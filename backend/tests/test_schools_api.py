"""Backend API tests for Chennai Schools Dashboard 2026"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestHealthAndRoot:
    def test_root(self):
        r = requests.get(f"{BASE_URL}/api/")
        assert r.status_code == 200

    def test_schools_returns_300(self):
        r = requests.get(f"{BASE_URL}/api/schools")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 300

    def test_schools_no_mongo_id(self):
        r = requests.get(f"{BASE_URL}/api/schools")
        data = r.json()
        for school in data[:5]:
            assert "_id" not in school

    def test_all_coordinates_unique(self):
        """Critical test: Verify all 300 schools have unique lat/lng coordinates (main fix)"""
        r = requests.get(f"{BASE_URL}/api/schools")
        assert r.status_code == 200
        data = r.json()
        coords = [(s['lat'], s['lng']) for s in data]
        unique_coords = set(coords)
        assert len(unique_coords) == len(data), f"Expected {len(data)} unique coords, got {len(unique_coords)}"

    def test_coordinates_valid_chennai_area(self):
        """Verify coordinates are within Chennai metropolitan area"""
        r = requests.get(f"{BASE_URL}/api/schools")
        data = r.json()
        # Chennai metro bounds approx: lat 12.6-13.4, lng 79.8-80.5
        chennai_valid = sum(1 for s in data if 12.6 <= s['lat'] <= 13.4 and 79.8 <= s['lng'] <= 80.5)
        # Allow some outside (boarding schools, feeder schools)
        assert chennai_valid >= 280, f"Only {chennai_valid}/300 schools within Chennai area"


class TestStats:
    def test_stats_total(self):
        r = requests.get(f"{BASE_URL}/api/schools/stats")
        assert r.status_code == 200
        data = r.json()
        assert data["total"] == 300

    def test_stats_board_counts(self):
        r = requests.get(f"{BASE_URL}/api/schools/stats")
        data = r.json()
        bc = data["board_counts"]
        assert bc.get("CBSE", 0) == 254
        assert bc.get("IB", 0) == 10
        assert bc.get("ICSE", 0) == 23
        assert bc.get("IGCSE", 0) == 6

    def test_stats_has_avg_fee(self):
        r = requests.get(f"{BASE_URL}/api/schools/stats")
        data = r.json()
        assert "avg_fee" in data
        assert data["avg_fee"] > 0


class TestSites:
    def test_sites_returns_7(self):
        r = requests.get(f"{BASE_URL}/api/sites")
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 7

    def test_sites_no_mongo_id(self):
        r = requests.get(f"{BASE_URL}/api/sites")
        data = r.json()
        for site in data:
            assert "_id" not in site


class TestFilters:
    def test_filter_by_board_cbse(self):
        r = requests.get(f"{BASE_URL}/api/schools?board=CBSE")
        assert r.status_code == 200
        data = r.json()
        assert all(s["board"] == "CBSE" for s in data)

    def test_filter_by_fee_tier(self):
        r = requests.get(f"{BASE_URL}/api/schools?fee_tier=Premium")
        assert r.status_code == 200
        data = r.json()
        assert all(s["fee_tier"] == "Premium" for s in data)
        assert len(data) > 0

    def test_filter_by_zone(self):
        r = requests.get(f"{BASE_URL}/api/schools?zone=Central")
        assert r.status_code == 200
        data = r.json()
        assert all(s["zone"] == "Central" for s in data)
        assert len(data) > 0

    def test_search_filter(self):
        r = requests.get(f"{BASE_URL}/api/schools?search=School")
        assert r.status_code == 200
        data = r.json()
        assert len(data) > 0


class TestDownload:
    def test_download_returns_excel(self):
        r = requests.get(f"{BASE_URL}/api/schools/download")
        assert r.status_code == 200
        assert "spreadsheetml" in r.headers.get("content-type", "")
        assert "Chennai_Schools_2026.xlsx" in r.headers.get("content-disposition", "")


class TestMeta:
    def test_meta_has_boards(self):
        r = requests.get(f"{BASE_URL}/api/schools/meta")
        assert r.status_code == 200
        data = r.json()
        assert "boards" in data
        assert "CBSE" in data["boards"]
