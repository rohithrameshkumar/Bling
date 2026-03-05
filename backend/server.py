from fastapi import FastAPI, APIRouter, Query
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, io
from pathlib import Path
from typing import List, Optional
import pandas as pd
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
