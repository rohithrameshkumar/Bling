from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone
import math

from database import db

router = APIRouter(prefix="/api/potential-sites")


class PotentialSite(BaseModel):
    location: str
    area: Optional[str] = ""
    broker: Optional[str] = ""
    land_area_acres: Optional[float] = None
    model: Optional[str] = "BTS"
    target_year_opening: Optional[str] = ""
    google_location: Optional[str] = ""
    current_status: Optional[str] = ""
    comments: Optional[str] = ""
    project_status: Optional[str] = "Ongoing-Leads-WIP"
    priority: Optional[str] = "Medium"
    lat: float
    lng: float
    # Financial inputs
    rent_per_sqft: Optional[float] = None
    rent_escalation_pct: Optional[float] = 15
    security_deposit_months: Optional[int] = 6
    total_bua_sqft: Optional[float] = None
    phase1_bua_sqft: Optional[float] = None
    phase2_bua_sqft: Optional[float] = None
    interior_cost_per_sqft: Optional[float] = 1250
    hvac_cost_per_sqft: Optional[float] = 375
    registration_cost_inr: Optional[float] = 10000000
    # Revenue assumptions
    base_tuition_fee: Optional[float] = 120000
    fee_increment_yoy_pct: Optional[float] = 8
    admission_fee: Optional[float] = 50000
    target_enrollment_year1: Optional[int] = 300
    student_teacher_ratio: Optional[int] = 20
    # Cost assumptions
    avg_teacher_salary: Optional[float] = 600000
    principal_salary: Optional[float] = 1200000
    admin_staff_count: Optional[int] = 8
    admin_salary: Optional[float] = 360000


class FeasibilityResult(BaseModel):
    initial_investment: float
    payback_years: Optional[float]
    irr: Optional[float]
    year5_ebitda: Optional[float]
    year5_revenue: Optional[float]
    is_viable: bool
    yearly_projections: List[dict]


def calculate_feasibility(site: PotentialSite) -> dict:
    """
    Calculate financial feasibility based on the EuroSchool/BHIS model from the Excel.
    Returns payback period, IRR estimate, EBITDA projections.
    """
    # Use Phase 1 BUA or total BUA
    bua = float(site.phase1_bua_sqft or site.total_bua_sqft or 60000)
    rent_per_sqft = float(site.rent_per_sqft or 45)
    interior_cost = float(site.interior_cost_per_sqft or 1250)
    hvac_cost = float(site.hvac_cost_per_sqft or 375)
    security_months = int(site.security_deposit_months or 6)
    registration = float(site.registration_cost_inr or 10000000)
    rent_escalation = float(site.rent_escalation_pct or 15) / 100
    
    base_fee = float(site.base_tuition_fee or 120000)
    fee_increment = float(site.fee_increment_yoy_pct or 8) / 100
    admission_fee = float(site.admission_fee or 50000)
    enrollment_y1 = int(site.target_enrollment_year1 or 300)
    str_ratio = int(site.student_teacher_ratio or 20)
    
    teacher_salary = float(site.avg_teacher_salary or 600000)
    principal_salary = float(site.principal_salary or 1200000)
    admin_count = int(site.admin_staff_count or 8)
    admin_salary = float(site.admin_salary or 360000)
    
    # Initial Investment (Year 0)
    interior_total = bua * (interior_cost + hvac_cost)
    monthly_rent = bua * rent_per_sqft
    annual_rent_y1 = monthly_rent * 12
    security_deposit = monthly_rent * security_months
    initial_investment = interior_total + security_deposit + registration
    
    # 10-year projections
    projections = []
    cumulative_cashflow = -initial_investment
    
    for year in range(1, 11):
        # Enrollment growth: Y1=300, then ~20% growth until capacity ~1500
        if year == 1:
            enrollment = enrollment_y1
        else:
            enrollment = min(int(projections[-1]["enrollment"] * 1.2), 1500)
        
        # Revenue
        tuition_fee = base_fee * ((1 + fee_increment) ** (year - 1))
        tuition_revenue = enrollment * tuition_fee
        
        # Admission revenue (new students only)
        new_admissions = enrollment - (projections[-1]["enrollment"] if year > 1 else 0)
        new_admissions = max(0, new_admissions)
        admission_revenue = new_admissions * admission_fee * ((1 + fee_increment) ** ((year - 1) // 3))
        
        # Transport & Other revenue (approx 15% of tuition)
        other_revenue = tuition_revenue * 0.15
        
        total_revenue = tuition_revenue + admission_revenue + other_revenue
        
        # Costs
        # Rent with escalation every 3 years
        escalation_periods = (year - 1) // 3
        current_rent = annual_rent_y1 * ((1 + rent_escalation) ** escalation_periods)
        gst_on_rent = current_rent * 0.18
        
        # Personnel
        num_teachers = math.ceil(enrollment / str_ratio)
        teacher_cost = num_teachers * teacher_salary * ((1.08) ** (year - 1))  # 8% annual increment
        principal_cost = principal_salary * ((1.08) ** (year - 1))
        admin_cost = admin_count * admin_salary * ((1.08) ** (year - 1))
        total_personnel = teacher_cost + principal_cost + admin_cost
        
        # Benefits (22% of personnel)
        benefits = total_personnel * 0.22
        
        # Other operating costs (8% of revenue)
        operating_costs = total_revenue * 0.08
        
        # Marketing (5% Y1-2, 3% Y3-4, 2% Y5+)
        if year <= 2:
            marketing = total_revenue * 0.05
        elif year <= 4:
            marketing = total_revenue * 0.03
        else:
            marketing = total_revenue * 0.02
        
        total_costs = current_rent + gst_on_rent + total_personnel + benefits + operating_costs + marketing
        
        ebitda = total_revenue - total_costs
        ebitda_margin = (ebitda / total_revenue * 100) if total_revenue > 0 else 0
        
        net_cashflow = ebitda
        cumulative_cashflow += net_cashflow
        
        projections.append({
            "year": year,
            "enrollment": enrollment,
            "revenue": round(total_revenue),
            "costs": round(total_costs),
            "rent": round(current_rent),
            "personnel": round(total_personnel + benefits),
            "ebitda": round(ebitda),
            "ebitda_margin": round(ebitda_margin, 1),
            "net_cashflow": round(net_cashflow),
            "cumulative_cashflow": round(cumulative_cashflow),
        })
    
    # Calculate payback period
    payback_years = None
    for i, p in enumerate(projections):
        if p["cumulative_cashflow"] >= 0:
            if i == 0:
                payback_years = 1.0
            else:
                prev = projections[i - 1]["cumulative_cashflow"]
                curr = p["cumulative_cashflow"]
                fraction = abs(prev) / (abs(prev) + curr) if (abs(prev) + curr) > 0 else 0
                payback_years = i + fraction
            break
    
    # Simple IRR estimate using Year 5 cashflow
    if payback_years and payback_years < 10:
        # Rough IRR approximation
        avg_annual_return = sum(p["net_cashflow"] for p in projections[:5]) / 5
        irr_estimate = (avg_annual_return / initial_investment) if initial_investment > 0 else 0
    else:
        irr_estimate = None
    
    year5_data = projections[4] if len(projections) >= 5 else projections[-1]
    
    return {
        "initial_investment": round(initial_investment),
        "payback_years": round(payback_years, 1) if payback_years else None,
        "irr": round(irr_estimate, 3) if irr_estimate else None,
        "year5_ebitda": year5_data["ebitda"],
        "year5_revenue": year5_data["revenue"],
        "is_viable": payback_years is not None and payback_years <= 7,
        "yearly_projections": projections,
    }


@router.get("")
async def list_potential_sites():
    """List all potential sites."""
    sites = await db.potential_sites.find({}, {"_id": 0}).to_list(500)
    return sites


@router.get("/{site_id}")
async def get_potential_site(site_id: int):
    """Get a specific potential site."""
    site = await db.potential_sites.find_one({"id": site_id}, {"_id": 0})
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return site


@router.post("")
async def create_potential_site(site: PotentialSite):
    """Create a new potential site."""
    # Generate ID
    max_id = await db.potential_sites.find_one(sort=[("id", -1)])
    new_id = (max_id["id"] + 1) if max_id else 1
    
    site_dict = site.dict()
    site_dict["id"] = new_id
    site_dict["created_at"] = datetime.now(timezone.utc).isoformat()
    site_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    # Calculate feasibility if financial data is provided
    if site.total_bua_sqft and site.rent_per_sqft:
        feasibility = calculate_feasibility(site)
        site_dict["feasibility"] = {
            "payback_years": feasibility["payback_years"],
            "irr": feasibility["irr"],
            "initial_investment": feasibility["initial_investment"],
            "is_viable": feasibility["is_viable"],
        }
    
    await db.potential_sites.insert_one(site_dict)
    # Don't return the dict that now has _id
    return {"id": new_id, "message": "Site created successfully"}


@router.put("/{site_id}")
async def update_potential_site(site_id: int, site: PotentialSite):
    """Update a potential site."""
    existing = await db.potential_sites.find_one({"id": site_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Site not found")
    
    site_dict = site.dict()
    site_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    # Recalculate feasibility
    if site.total_bua_sqft and site.rent_per_sqft:
        feasibility = calculate_feasibility(site)
        site_dict["feasibility"] = {
            "payback_years": feasibility["payback_years"],
            "irr": feasibility["irr"],
            "initial_investment": feasibility["initial_investment"],
            "is_viable": feasibility["is_viable"],
        }
    
    await db.potential_sites.update_one(
        {"id": site_id},
        {"$set": site_dict}
    )
    return {"message": "Site updated successfully"}


@router.delete("/{site_id}")
async def delete_potential_site(site_id: int):
    """Delete a potential site."""
    result = await db.potential_sites.delete_one({"id": site_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Site not found")
    return {"message": "Site deleted successfully"}


@router.post("/calculate-feasibility")
async def calculate_site_feasibility(site: PotentialSite):
    """Calculate feasibility for a site without saving."""
    result = calculate_feasibility(site)
    return result


@router.post("/bulk-upload")
async def bulk_upload_sites(sites: List[PotentialSite]):
    """Bulk upload potential sites."""
    max_id = await db.potential_sites.find_one(sort=[("id", -1)])
    current_id = (max_id["id"] + 1) if max_id else 1
    
    inserted = 0
    for site in sites:
        site_dict = site.dict()
        site_dict["id"] = current_id
        site_dict["created_at"] = datetime.now(timezone.utc).isoformat()
        site_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
        
        if site.total_bua_sqft and site.rent_per_sqft:
            feasibility = calculate_feasibility(site)
            site_dict["feasibility"] = {
                "payback_years": feasibility["payback_years"],
                "irr": feasibility["irr"],
                "initial_investment": feasibility["initial_investment"],
                "is_viable": feasibility["is_viable"],
            }
        
        await db.potential_sites.insert_one(site_dict)
        current_id += 1
        inserted += 1
    
    return {"message": f"Uploaded {inserted} sites successfully"}
