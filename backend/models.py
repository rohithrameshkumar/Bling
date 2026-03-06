from pydantic import BaseModel
from typing import Optional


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
