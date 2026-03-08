from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
import os
import logging

from database import db, client
from school_data import SCHOOLS, POTENTIAL_SITES
from routers.schools import router as schools_router
from routers.demographics import router as demographics_router
from routers.property_prices import router as property_prices_router
from routers.analytics import router as analytics_router
from routers.reports import router as reports_router
from routers.potential_sites import router as potential_sites_router

app = FastAPI(title="RoRa's School Intelligence Package")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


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


@app.get("/api/health")
async def health():
    return {"status": "ok"}


app.include_router(schools_router)
app.include_router(demographics_router)
app.include_router(property_prices_router)
app.include_router(analytics_router)
app.include_router(reports_router)
app.include_router(potential_sites_router)


@app.get("/api/")
async def root():
    return {"message": "RoRa's School Intelligence API 2026"}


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
