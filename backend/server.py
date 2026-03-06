from fastapi import FastAPI, APIRouter, Query, UploadFile, File, Body
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, io
from pathlib import Path
from typing import List, Optional
import pandas as pd
from pydantic import BaseModel
from school_data import SCHOOLS, POTENTIAL_SITES

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Chennai Schools Dashboard 2026")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class SchoolCreate(BaseModel):
    name: str
    area: str
    address: str = ""
    board: str = "CBSE"
    board_detail: str = ""
    lat: float = 13.0827
    lng: float = 80.2707
    student_strength: int = 0
    annual_fee_min: int = 0
    annual_fee_max: int = 0
    fee_tier: str = "Mid-Range"
    management: str = ""
    notable: str = ""
    zone: str = "Central"


class SchoolUpdate(BaseModel):
    name: Optional[str] = None
    area: Optional[str] = None
    address: Optional[str] = None
    board: Optional[str] = None
    board_detail: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    student_strength: Optional[int] = None
    annual_fee_min: Optional[int] = None
    annual_fee_max: Optional[int] = None
    fee_tier: Optional[str] = None
    management: Optional[str] = None
    notable: Optional[str] = None
    zone: Optional[str] = None


# ── Seed on startup ────────────────────────────────────────────────────────────
@app.on_event("startup")
async def seed_db():
    count = await db.schools.count_documents({})
    if count == 0:
        await db.schools.insert_many(SCHOOLS)
        logger.info(f"Seeded {len(SCHOOLS)} schools")
    sites_count = await db.sites.count_documents({})
    if sites_count == 0:
        await db.sites.insert_many(POTENTIAL_SITES)
        logger.info(f"Seeded {len(POTENTIAL_SITES)} potential sites")


def build_filter(board=None, fee_tier=None, zone=None, search=None):
    q = {}
    if board and board != "All":
        boards = board.split(",")
        q["board"] = {"$in": boards}
    if fee_tier and fee_tier != "All":
        tiers = fee_tier.split(",")
        q["fee_tier"] = {"$in": tiers}
    if zone and zone != "All":
        zones = zone.split(",")
        q["zone"] = {"$in": zones}
    if search:
        q["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"area": {"$regex": search, "$options": "i"}},
            {"management": {"$regex": search, "$options": "i"}},
        ]
    return q


@api_router.get("/schools")
async def get_schools(
    board: Optional[str] = Query(None),
    fee_tier: Optional[str] = Query(None),
    zone: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(500),
):
    q = build_filter(board, fee_tier, zone, search)
    docs = await db.schools.find(q, {"_id": 0}).limit(limit).to_list(500)
    return docs


@api_router.get("/schools/stats")
async def get_stats(
    board: Optional[str] = Query(None),
    fee_tier: Optional[str] = Query(None),
    zone: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
):
    q = build_filter(board, fee_tier, zone, search)
    docs = await db.schools.find(q, {"_id": 0}).to_list(1000)
    total = len(docs)
    board_counts = {}
    zone_counts = {}
    tier_counts = {}
    fees = []
    for d in docs:
        board_counts[d["board"]] = board_counts.get(d["board"], 0) + 1
        zone_counts[d["zone"]] = zone_counts.get(d["zone"], 0) + 1
        tier_counts[d["fee_tier"]] = tier_counts.get(d["fee_tier"], 0) + 1
        if d["annual_fee_min"] > 0:
            fees.append((d["annual_fee_min"] + d["annual_fee_max"]) / 2)
    avg_fee = int(sum(fees) / len(fees)) if fees else 0
    return {
        "total": total,
        "board_counts": board_counts,
        "zone_counts": zone_counts,
        "tier_counts": tier_counts,
        "avg_fee": avg_fee,
    }


@api_router.get("/schools/download")
async def download_schools(
    board: Optional[str] = Query(None),
    fee_tier: Optional[str] = Query(None),
    zone: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
):
    q = build_filter(board, fee_tier, zone, search)
    docs = await db.schools.find(q, {"_id": 0}).to_list(1000)
    for d in docs:
        d["Annual Fee Min (₹)"] = d.pop("annual_fee_min")
        d["Annual Fee Max (₹)"] = d.pop("annual_fee_max")
        d["Student Strength"] = d.pop("student_strength")
        d["Board Detail"] = d.pop("board_detail")
        d["Fee Tier"] = d.pop("fee_tier")
        d["Google Maps"] = d.pop("google_maps")
        d["School Name"] = d.pop("name")
        d["Area"] = d.pop("area")
        d["Address"] = d.pop("address")
        d["Board"] = d.pop("board")
        d["Zone"] = d.pop("zone")
        d["Management"] = d.pop("management")
        d["Notable"] = d.pop("notable")
    cols = ["id", "School Name", "Area", "Address", "Board", "Board Detail",
            "Zone", "Annual Fee Min (₹)", "Annual Fee Max (₹)", "Fee Tier",
            "Student Strength", "Management", "Notable", "Google Maps", "lat", "lng"]
    df = pd.DataFrame(docs)
    # reorder columns that exist
    existing = [c for c in cols if c in df.columns]
    df = df[existing]
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Chennai Schools 2026")
        ws = writer.sheets["Chennai Schools 2026"]
        for col in ws.columns:
            ws.column_dimensions[col[0].column_letter].width = max(
                len(str(col[0].value or "")), 15
            )
    output.seek(0)
    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=Chennai_Schools_2026.xlsx"},
    )


@api_router.get("/sites")
async def get_sites():
    docs = await db.sites.find({}, {"_id": 0}).to_list(20)
    return docs


@api_router.get("/schools/meta")
async def get_meta():
    boards = await db.schools.distinct("board")
    zones = await db.schools.distinct("zone")
    tiers = await db.schools.distinct("fee_tier")
    return {"boards": sorted(boards), "zones": sorted(zones), "fee_tiers": tiers}


# ── Admin CRUD ──────────────────────────────────────────────────────────────────
@api_router.post("/schools")
async def create_school(school: SchoolCreate):
    last = await db.schools.find_one(sort=[("id", -1)], projection={"_id": 0, "id": 1})
    new_id = (last["id"] + 1) if last else 1
    doc = school.dict()
    doc["id"] = new_id
    doc["google_maps"] = f"https://maps.google.com/?q={doc['lat']},{doc['lng']}"
    await db.schools.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api_router.put("/schools/{school_id}")
async def update_school(school_id: int, updates: SchoolUpdate):
    update_dict = {k: v for k, v in updates.dict().items() if v is not None}
    if "lat" in update_dict or "lng" in update_dict:
        existing = await db.schools.find_one({"id": school_id}, {"_id": 0})
        lat = update_dict.get("lat", existing["lat"])
        lng = update_dict.get("lng", existing["lng"])
        update_dict["google_maps"] = f"https://maps.google.com/?q={lat},{lng}"
    result = await db.schools.update_one({"id": school_id}, {"$set": update_dict})
    if result.matched_count == 0:
        return {"error": "School not found"}
    doc = await db.schools.find_one({"id": school_id}, {"_id": 0})
    return doc


@api_router.delete("/schools/{school_id}")
async def delete_school(school_id: int):
    result = await db.schools.delete_one({"id": school_id})
    if result.deleted_count == 0:
        return {"error": "School not found"}
    return {"message": "Deleted", "id": school_id}


# ── Bulk Upload ─────────────────────────────────────────────────────────────────
@api_router.post("/schools/upload")
async def upload_schools(file: UploadFile = File(...)):
    contents = await file.read()
    try:
        df = pd.read_excel(io.BytesIO(contents), engine="openpyxl")
    except Exception as e:
        return {"error": f"Could not parse Excel file: {str(e)}"}

    # Normalize column names
    col_map = {}
    for c in df.columns:
        cl = c.strip().lower().replace(" ", "_").replace("(", "").replace(")", "").replace("₹", "").replace("'", "")
        if "school" in cl and "name" in cl:
            col_map[c] = "name"
        elif cl in ("name",):
            col_map[c] = "name"
        elif cl in ("area",):
            col_map[c] = "area"
        elif cl in ("address",):
            col_map[c] = "address"
        elif cl in ("board",):
            col_map[c] = "board"
        elif "board_detail" in cl or "board detail" in cl.replace("_", " "):
            col_map[c] = "board_detail"
        elif cl in ("lat", "latitude"):
            col_map[c] = "lat"
        elif cl in ("lng", "longitude", "lon"):
            col_map[c] = "lng"
        elif "fee_min" in cl or "annual_fee_min" in cl:
            col_map[c] = "annual_fee_min"
        elif "fee_max" in cl or "annual_fee_max" in cl:
            col_map[c] = "annual_fee_max"
        elif "fee_tier" in cl or "tier" in cl:
            col_map[c] = "fee_tier"
        elif "student" in cl and ("strength" in cl or "count" in cl):
            col_map[c] = "student_strength"
        elif cl in ("zone",):
            col_map[c] = "zone"
        elif cl in ("management",):
            col_map[c] = "management"
        elif cl in ("notable", "highlights"):
            col_map[c] = "notable"

    df = df.rename(columns=col_map)

    last = await db.schools.find_one(sort=[("id", -1)], projection={"_id": 0, "id": 1})
    next_id = (last["id"] + 1) if last else 1

    inserted = 0
    errors = []
    for idx, row in df.iterrows():
        row_dict = row.to_dict()
        if "name" not in row_dict or pd.isna(row_dict.get("name")):
            errors.append(f"Row {idx+2}: Missing school name")
            continue
        doc = {
            "id": next_id,
            "name": str(row_dict.get("name", "")),
            "area": str(row_dict.get("area", "")),
            "address": str(row_dict.get("address", "")),
            "board": str(row_dict.get("board", "CBSE")),
            "board_detail": str(row_dict.get("board_detail", "")),
            "lat": float(row_dict.get("lat", 13.0827)),
            "lng": float(row_dict.get("lng", 80.2707)),
            "student_strength": int(row_dict.get("student_strength", 0)) if not pd.isna(row_dict.get("student_strength", 0)) else 0,
            "annual_fee_min": int(row_dict.get("annual_fee_min", 0)) if not pd.isna(row_dict.get("annual_fee_min", 0)) else 0,
            "annual_fee_max": int(row_dict.get("annual_fee_max", 0)) if not pd.isna(row_dict.get("annual_fee_max", 0)) else 0,
            "fee_tier": str(row_dict.get("fee_tier", "Mid-Range")),
            "management": str(row_dict.get("management", "")),
            "notable": str(row_dict.get("notable", "")),
            "zone": str(row_dict.get("zone", "Central")),
        }
        doc["google_maps"] = f"https://maps.google.com/?q={doc['lat']},{doc['lng']}"
        # Clean nan strings
        for k, v in doc.items():
            if isinstance(v, str) and v.lower() == "nan":
                doc[k] = ""
        await db.schools.insert_one(doc)
        next_id += 1
        inserted += 1

    return {"inserted": inserted, "errors": errors, "total_rows": len(df)}


# ── Demographics (Enriched — Census 2011 + Chennai Master Plan 2026 projections) ─
# Sources: Census 2011, Chennai Metropolitan Development Authority, TN Urban Dev.
DEMOGRAPHICS = [
    {"area": "Anna Nagar", "lat": 13.085, "lng": 80.210, "zone": "Central",
     "population_density": 28000, "avg_household_income": 1500000, "education_index": 0.85,
     "residential_growth": "Moderate", "literacy_rate": 93.2, "school_age_pct": 14.5,
     "sex_ratio": 998, "it_corridor": False, "ward_population": 185000},
    {"area": "Adyar", "lat": 13.003, "lng": 80.256, "zone": "Central",
     "population_density": 22000, "avg_household_income": 1800000, "education_index": 0.90,
     "residential_growth": "Low", "literacy_rate": 95.1, "school_age_pct": 12.8,
     "sex_ratio": 1012, "it_corridor": False, "ward_population": 155000},
    {"area": "Mylapore", "lat": 13.033, "lng": 80.270, "zone": "Central",
     "population_density": 30000, "avg_household_income": 1400000, "education_index": 0.88,
     "residential_growth": "Low", "literacy_rate": 94.0, "school_age_pct": 13.2,
     "sex_ratio": 1005, "it_corridor": False, "ward_population": 210000},
    {"area": "T. Nagar", "lat": 13.040, "lng": 80.233, "zone": "Central",
     "population_density": 35000, "avg_household_income": 1200000, "education_index": 0.82,
     "residential_growth": "Low", "literacy_rate": 92.5, "school_age_pct": 14.0,
     "sex_ratio": 990, "it_corridor": False, "ward_population": 245000},
    {"area": "Nungambakkam", "lat": 13.058, "lng": 80.242, "zone": "Central",
     "population_density": 25000, "avg_household_income": 2200000, "education_index": 0.92,
     "residential_growth": "Low", "literacy_rate": 96.0, "school_age_pct": 11.5,
     "sex_ratio": 1008, "it_corridor": False, "ward_population": 120000},
    {"area": "Kilpauk", "lat": 13.078, "lng": 80.240, "zone": "Central",
     "population_density": 24000, "avg_household_income": 1300000, "education_index": 0.83,
     "residential_growth": "Moderate", "literacy_rate": 93.0, "school_age_pct": 14.2,
     "sex_ratio": 995, "it_corridor": False, "ward_population": 168000},
    {"area": "Egmore", "lat": 13.072, "lng": 80.262, "zone": "Central",
     "population_density": 32000, "avg_household_income": 1100000, "education_index": 0.80,
     "residential_growth": "Low", "literacy_rate": 91.8, "school_age_pct": 15.0,
     "sex_ratio": 985, "it_corridor": False, "ward_population": 224000},
    {"area": "Guindy", "lat": 13.008, "lng": 80.222, "zone": "Central",
     "population_density": 18000, "avg_household_income": 1600000, "education_index": 0.86,
     "residential_growth": "Moderate", "literacy_rate": 93.5, "school_age_pct": 13.8,
     "sex_ratio": 992, "it_corridor": True, "ward_population": 126000},
    {"area": "Velachery", "lat": 12.980, "lng": 80.220, "zone": "Central",
     "population_density": 26000, "avg_household_income": 1200000, "education_index": 0.78,
     "residential_growth": "High", "literacy_rate": 91.0, "school_age_pct": 16.5,
     "sex_ratio": 988, "it_corridor": False, "ward_population": 182000},
    {"area": "Besant Nagar", "lat": 13.000, "lng": 80.267, "zone": "Central",
     "population_density": 15000, "avg_household_income": 2000000, "education_index": 0.91,
     "residential_growth": "Low", "literacy_rate": 95.5, "school_age_pct": 11.0,
     "sex_ratio": 1015, "it_corridor": False, "ward_population": 75000},
    {"area": "Sholinganallur", "lat": 12.900, "lng": 80.228, "zone": "South (OMR)",
     "population_density": 12000, "avg_household_income": 1800000, "education_index": 0.87,
     "residential_growth": "Very High", "literacy_rate": 94.2, "school_age_pct": 17.5,
     "sex_ratio": 978, "it_corridor": True, "ward_population": 210000},
    {"area": "Perungudi", "lat": 12.958, "lng": 80.241, "zone": "South (OMR)",
     "population_density": 16000, "avg_household_income": 1500000, "education_index": 0.84,
     "residential_growth": "High", "literacy_rate": 92.8, "school_age_pct": 16.2,
     "sex_ratio": 982, "it_corridor": True, "ward_population": 176000},
    {"area": "Taramani", "lat": 12.990, "lng": 80.243, "zone": "South (OMR)",
     "population_density": 14000, "avg_household_income": 1700000, "education_index": 0.88,
     "residential_growth": "High", "literacy_rate": 93.8, "school_age_pct": 15.0,
     "sex_ratio": 985, "it_corridor": True, "ward_population": 98000},
    {"area": "Thoraipakkam", "lat": 12.943, "lng": 80.232, "zone": "South (OMR)",
     "population_density": 11000, "avg_household_income": 1600000, "education_index": 0.85,
     "residential_growth": "Very High", "literacy_rate": 93.0, "school_age_pct": 18.0,
     "sex_ratio": 975, "it_corridor": True, "ward_population": 154000},
    {"area": "Siruseri", "lat": 12.825, "lng": 80.220, "zone": "South (OMR)",
     "population_density": 5000, "avg_household_income": 1900000, "education_index": 0.89,
     "residential_growth": "Very High", "literacy_rate": 94.5, "school_age_pct": 19.0,
     "sex_ratio": 970, "it_corridor": True, "ward_population": 45000},
    {"area": "Kelambakkam", "lat": 12.789, "lng": 80.218, "zone": "South (OMR)",
     "population_density": 4000, "avg_household_income": 1400000, "education_index": 0.80,
     "residential_growth": "Very High", "literacy_rate": 91.5, "school_age_pct": 20.0,
     "sex_ratio": 968, "it_corridor": True, "ward_population": 32000},
    {"area": "Medavakkam", "lat": 12.920, "lng": 80.190, "zone": "South (OMR)",
     "population_density": 18000, "avg_household_income": 1100000, "education_index": 0.76,
     "residential_growth": "High", "literacy_rate": 90.5, "school_age_pct": 17.0,
     "sex_ratio": 990, "it_corridor": False, "ward_population": 162000},
    {"area": "Pallikaranai", "lat": 12.940, "lng": 80.210, "zone": "South (OMR)",
     "population_density": 15000, "avg_household_income": 1200000, "education_index": 0.77,
     "residential_growth": "High", "literacy_rate": 91.0, "school_age_pct": 16.8,
     "sex_ratio": 988, "it_corridor": False, "ward_population": 135000},
    {"area": "Chromepet", "lat": 12.952, "lng": 80.142, "zone": "South (SW)",
     "population_density": 20000, "avg_household_income": 900000, "education_index": 0.72,
     "residential_growth": "Moderate", "literacy_rate": 89.5, "school_age_pct": 15.5,
     "sex_ratio": 995, "it_corridor": False, "ward_population": 180000},
    {"area": "Tambaram", "lat": 12.925, "lng": 80.118, "zone": "South (SW)",
     "population_density": 15000, "avg_household_income": 800000, "education_index": 0.70,
     "residential_growth": "High", "literacy_rate": 88.5, "school_age_pct": 16.0,
     "sex_ratio": 998, "it_corridor": False, "ward_population": 195000},
    {"area": "Pallavaram", "lat": 12.968, "lng": 80.148, "zone": "South (SW)",
     "population_density": 22000, "avg_household_income": 850000, "education_index": 0.71,
     "residential_growth": "Moderate", "literacy_rate": 89.0, "school_age_pct": 15.8,
     "sex_ratio": 992, "it_corridor": False, "ward_population": 176000},
    {"area": "Perungalathur", "lat": 12.900, "lng": 80.098, "zone": "South (SW)",
     "population_density": 8000, "avg_household_income": 750000, "education_index": 0.68,
     "residential_growth": "Very High", "literacy_rate": 87.5, "school_age_pct": 18.5,
     "sex_ratio": 1000, "it_corridor": False, "ward_population": 72000},
    {"area": "Ambattur", "lat": 13.114, "lng": 80.160, "zone": "North",
     "population_density": 20000, "avg_household_income": 900000, "education_index": 0.72,
     "residential_growth": "Moderate", "literacy_rate": 89.8, "school_age_pct": 15.2,
     "sex_ratio": 990, "it_corridor": True, "ward_population": 200000},
    {"area": "Avadi", "lat": 13.115, "lng": 80.097, "zone": "North",
     "population_density": 14000, "avg_household_income": 700000, "education_index": 0.68,
     "residential_growth": "High", "literacy_rate": 87.0, "school_age_pct": 16.5,
     "sex_ratio": 1002, "it_corridor": False, "ward_population": 345000},
    {"area": "Kolathur", "lat": 13.122, "lng": 80.218, "zone": "North",
     "population_density": 18000, "avg_household_income": 800000, "education_index": 0.70,
     "residential_growth": "High", "literacy_rate": 88.2, "school_age_pct": 16.0,
     "sex_ratio": 988, "it_corridor": False, "ward_population": 162000},
    {"area": "Perambur", "lat": 13.112, "lng": 80.245, "zone": "North",
     "population_density": 25000, "avg_household_income": 750000, "education_index": 0.69,
     "residential_growth": "Low", "literacy_rate": 87.5, "school_age_pct": 14.8,
     "sex_ratio": 985, "it_corridor": False, "ward_population": 225000},
    {"area": "Madhavaram", "lat": 13.155, "lng": 80.232, "zone": "North",
     "population_density": 10000, "avg_household_income": 650000, "education_index": 0.65,
     "residential_growth": "High", "literacy_rate": 85.5, "school_age_pct": 17.5,
     "sex_ratio": 1005, "it_corridor": False, "ward_population": 120000},
    {"area": "Mogappair", "lat": 13.088, "lng": 80.172, "zone": "North",
     "population_density": 20000, "avg_household_income": 1100000, "education_index": 0.78,
     "residential_growth": "Moderate", "literacy_rate": 91.5, "school_age_pct": 15.0,
     "sex_ratio": 995, "it_corridor": False, "ward_population": 160000},
    {"area": "Porur", "lat": 13.035, "lng": 80.158, "zone": "West",
     "population_density": 14000, "avg_household_income": 1000000, "education_index": 0.75,
     "residential_growth": "High", "literacy_rate": 90.0, "school_age_pct": 16.2,
     "sex_ratio": 992, "it_corridor": False, "ward_population": 140000},
    {"area": "Poonamallee", "lat": 13.048, "lng": 80.100, "zone": "West",
     "population_density": 8000, "avg_household_income": 750000, "education_index": 0.68,
     "residential_growth": "Very High", "literacy_rate": 87.0, "school_age_pct": 18.0,
     "sex_ratio": 998, "it_corridor": False, "ward_population": 96000},
    {"area": "Virugambakkam", "lat": 13.050, "lng": 80.190, "zone": "West",
     "population_density": 22000, "avg_household_income": 1100000, "education_index": 0.76,
     "residential_growth": "Moderate", "literacy_rate": 91.0, "school_age_pct": 15.5,
     "sex_ratio": 996, "it_corridor": False, "ward_population": 154000},
    {"area": "Sriperumbudur", "lat": 12.965, "lng": 79.941, "zone": "West",
     "population_density": 3000, "avg_household_income": 900000, "education_index": 0.72,
     "residential_growth": "Very High", "literacy_rate": 88.0, "school_age_pct": 19.5,
     "sex_ratio": 975, "it_corridor": True, "ward_population": 55000},
    {"area": "Madipakkam", "lat": 12.963, "lng": 80.198, "zone": "South (OMR)",
     "population_density": 20000, "avg_household_income": 1000000, "education_index": 0.75,
     "residential_growth": "Moderate", "literacy_rate": 90.2, "school_age_pct": 15.8,
     "sex_ratio": 992, "it_corridor": False, "ward_population": 180000},
    {"area": "Thiruvanmiyur", "lat": 12.979, "lng": 80.260, "zone": "Central",
     "population_density": 19000, "avg_household_income": 1600000, "education_index": 0.87,
     "residential_growth": "Low", "literacy_rate": 94.0, "school_age_pct": 13.0,
     "sex_ratio": 1010, "it_corridor": False, "ward_population": 133000},
    {"area": "Kotturpuram", "lat": 12.987, "lng": 80.240, "zone": "Central",
     "population_density": 16000, "avg_household_income": 1900000, "education_index": 0.90,
     "residential_growth": "Low", "literacy_rate": 95.0, "school_age_pct": 12.0,
     "sex_ratio": 1015, "it_corridor": False, "ward_population": 48000},
    {"area": "Nanganallur", "lat": 12.980, "lng": 80.195, "zone": "South (SW)",
     "population_density": 23000, "avg_household_income": 1000000, "education_index": 0.74,
     "residential_growth": "Low", "literacy_rate": 90.5, "school_age_pct": 14.5,
     "sex_ratio": 998, "it_corridor": False, "ward_population": 161000},
    {"area": "Saidapet", "lat": 13.023, "lng": 80.230, "zone": "Central",
     "population_density": 27000, "avg_household_income": 1100000, "education_index": 0.79,
     "residential_growth": "Low", "literacy_rate": 91.2, "school_age_pct": 14.8,
     "sex_ratio": 988, "it_corridor": False, "ward_population": 189000},
    {"area": "Ashok Nagar", "lat": 13.038, "lng": 80.210, "zone": "Central",
     "population_density": 30000, "avg_household_income": 1050000, "education_index": 0.80,
     "residential_growth": "Low", "literacy_rate": 92.0, "school_age_pct": 14.0,
     "sex_ratio": 994, "it_corridor": False, "ward_population": 195000},
    {"area": "KK Nagar", "lat": 13.035, "lng": 80.213, "zone": "West",
     "population_density": 25000, "avg_household_income": 1000000, "education_index": 0.77,
     "residential_growth": "Low", "literacy_rate": 91.0, "school_age_pct": 14.5,
     "sex_ratio": 992, "it_corridor": False, "ward_population": 175000},
    {"area": "Villivakkam", "lat": 13.107, "lng": 80.215, "zone": "North",
     "population_density": 21000, "avg_household_income": 850000, "education_index": 0.71,
     "residential_growth": "Moderate", "literacy_rate": 89.0, "school_age_pct": 15.5,
     "sex_ratio": 990, "it_corridor": False, "ward_population": 189000},
    {"area": "Guduvanchery", "lat": 12.845, "lng": 80.058, "zone": "South (SW)",
     "population_density": 5000, "avg_household_income": 700000, "education_index": 0.66,
     "residential_growth": "Very High", "literacy_rate": 86.0, "school_age_pct": 20.0,
     "sex_ratio": 1005, "it_corridor": False, "ward_population": 60000},
]


@api_router.get("/demographics")
async def get_demographics():
    # Enrich demographic data with school-derived metrics
    schools = list(await db.schools.find({}, {"_id": 0, "lat": 1, "lng": 1, "annual_fee_min": 1, "annual_fee_max": 1, "area": 1}).to_list(length=1000))
    growth_map = {"Low": 1, "Moderate": 2, "High": 3, "Very High": 4}

    enriched = []
    for d in DEMOGRAPHICS:
        item = dict(d)
        # Count schools within ~2km radius of this area center
        nearby = [s for s in schools if abs(s["lat"] - d["lat"]) < 0.02 and abs(s["lng"] - d["lng"]) < 0.02]
        item["schools_in_area"] = len(nearby)
        fees = [(s["annual_fee_min"] + s["annual_fee_max"]) / 2 for s in nearby if s.get("annual_fee_min", 0) > 0]
        item["avg_fee_in_area"] = round(sum(fees) / len(fees)) if fees else 0
        # Under-served score: high school-age % and low school density = high score
        school_age = d.get("school_age_pct", 15)
        schools_count = max(item["schools_in_area"], 1)
        item["underserved_score"] = round((school_age / schools_count) * 10, 1)
        item["residential_growth_score"] = growth_map.get(d.get("residential_growth", "Low"), 1)
        item["it_corridor_score"] = 1 if d.get("it_corridor") else 0
        enriched.append(item)
    return enriched


@api_router.get("/")
async def root():
    return {"message": "Chennai Schools API 2026"}

app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
