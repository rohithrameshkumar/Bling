from fastapi import APIRouter, Query, UploadFile, File
from fastapi.responses import StreamingResponse
from typing import Optional
import io
import pandas as pd

from database import db
from models import SchoolCreate, SchoolUpdate

router = APIRouter(prefix="/api")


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


@router.get("/schools")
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


@router.get("/schools/stats")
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


@router.get("/schools/download")
async def download_schools(
    board: Optional[str] = Query(None),
    fee_tier: Optional[str] = Query(None),
    zone: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
):
    q = build_filter(board, fee_tier, zone, search)
    docs = await db.schools.find(q, {"_id": 0}).to_list(1000)
    for d in docs:
        d["Annual Fee Min (INR)"] = d.pop("annual_fee_min")
        d["Annual Fee Max (INR)"] = d.pop("annual_fee_max")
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
    cols = [
        "id", "School Name", "Area", "Address", "Board", "Board Detail",
        "Zone", "Annual Fee Min (INR)", "Annual Fee Max (INR)", "Fee Tier",
        "Student Strength", "Management", "Notable", "Google Maps", "lat", "lng",
    ]
    df = pd.DataFrame(docs)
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


@router.get("/sites")
async def get_sites():
    docs = await db.sites.find({}, {"_id": 0}).to_list(20)
    return docs


@router.get("/schools/meta")
async def get_meta():
    boards = await db.schools.distinct("board")
    zones = await db.schools.distinct("zone")
    tiers = await db.schools.distinct("fee_tier")
    return {"boards": sorted(boards), "zones": sorted(zones), "fee_tiers": tiers}


# ── Admin CRUD ──────────────────────────────────────────────────────────────────
@router.post("/schools")
async def create_school(school: SchoolCreate):
    last = await db.schools.find_one(sort=[("id", -1)], projection={"_id": 0, "id": 1})
    new_id = (last["id"] + 1) if last else 1
    doc = school.dict()
    doc["id"] = new_id
    doc["google_maps"] = f"https://maps.google.com/?q={doc['lat']},{doc['lng']}"
    await db.schools.insert_one(doc)
    doc.pop("_id", None)
    return doc


@router.put("/schools/{school_id}")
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


@router.delete("/schools/{school_id}")
async def delete_school(school_id: int):
    result = await db.schools.delete_one({"id": school_id})
    if result.deleted_count == 0:
        return {"error": "School not found"}
    return {"message": "Deleted", "id": school_id}


# ── Bulk Upload ─────────────────────────────────────────────────────────────────
@router.post("/schools/upload")
async def upload_schools(file: UploadFile = File(...)):
    contents = await file.read()
    try:
        df = pd.read_excel(io.BytesIO(contents), engine="openpyxl")
    except Exception as e:
        return {"error": f"Could not parse Excel file: {str(e)}"}

    col_map = {}
    for c in df.columns:
        cl = c.strip().lower().replace(" ", "_").replace("(", "").replace(")", "").replace("INR", "").replace("'", "")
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
        for k, v in doc.items():
            if isinstance(v, str) and v.lower() == "nan":
                doc[k] = ""
        await db.schools.insert_one(doc)
        next_id += 1
        inserted += 1

    return {"inserted": inserted, "errors": errors, "total_rows": len(df)}
