"""Backend API tests for Admin CRUD endpoints - POST/PUT/DELETE /api/schools, bulk upload, and demographics"""
import pytest
import requests
import os
import io

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestAdminCreate:
    """Test POST /api/schools - Create new school"""
    
    def test_create_school_success(self):
        """Create a new school and verify it's persisted"""
        payload = {
            "name": "TEST_New Academy 2026",
            "area": "Anna Nagar",
            "address": "123 Test Street",
            "board": "CBSE",
            "lat": 13.089,
            "lng": 80.211,
            "student_strength": 500,
            "annual_fee_min": 50000,
            "annual_fee_max": 80000,
            "fee_tier": "Mid-Range",
            "zone": "Central"
        }
        r = requests.post(f"{BASE_URL}/api/schools", json=payload)
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
        
        data = r.json()
        # Verify response contains new ID
        assert "id" in data, "Response should include new school id"
        assert data["name"] == payload["name"]
        assert data["board"] == payload["board"]
        assert data["lat"] == payload["lat"]
        assert data["lng"] == payload["lng"]
        
        # Verify google_maps link is generated
        assert "google_maps" in data
        assert f"{payload['lat']}" in data["google_maps"]
        
        # Store id for cleanup later
        self.__class__.created_id = data["id"]
        
        # GET to verify persistence
        r2 = requests.get(f"{BASE_URL}/api/schools?search=TEST_New Academy 2026")
        assert r2.status_code == 200
        schools = r2.json()
        found = [s for s in schools if s["name"] == payload["name"]]
        assert len(found) > 0, "Created school should be found in GET"
    
    def test_create_school_with_defaults(self):
        """Create school with minimal fields - defaults should apply"""
        payload = {
            "name": "TEST_Minimal School",
            "area": "T. Nagar"
        }
        r = requests.post(f"{BASE_URL}/api/schools", json=payload)
        assert r.status_code == 200
        data = r.json()
        
        # Check defaults applied
        assert data["board"] == "CBSE"  # default
        assert data["fee_tier"] == "Mid-Range"  # default
        assert data["zone"] == "Central"  # default
        self.__class__.minimal_id = data["id"]


class TestAdminUpdate:
    """Test PUT /api/schools/{id} - Update existing school"""
    
    def test_update_school_success(self):
        """Update a school and verify changes persist"""
        # First create a school to update
        create_payload = {
            "name": "TEST_Update Target School",
            "area": "Adyar",
            "board": "CBSE",
            "lat": 13.010,
            "lng": 80.250,
            "annual_fee_min": 40000,
            "annual_fee_max": 60000
        }
        create_r = requests.post(f"{BASE_URL}/api/schools", json=create_payload)
        assert create_r.status_code == 200
        school_id = create_r.json()["id"]
        
        # Now update it
        update_payload = {
            "name": "TEST_Updated Academy Name",
            "annual_fee_min": 55000,
            "annual_fee_max": 85000,
            "student_strength": 750
        }
        r = requests.put(f"{BASE_URL}/api/schools/{school_id}", json=update_payload)
        assert r.status_code == 200
        
        data = r.json()
        assert data["name"] == update_payload["name"]
        assert data["annual_fee_min"] == update_payload["annual_fee_min"]
        assert data["annual_fee_max"] == update_payload["annual_fee_max"]
        assert data["student_strength"] == update_payload["student_strength"]
        # Original fields should remain
        assert data["area"] == create_payload["area"]
        assert data["board"] == create_payload["board"]
        
        # Store for cleanup
        self.__class__.updated_id = school_id
    
    def test_update_school_changes_google_maps(self):
        """Updating lat/lng should update google_maps link"""
        # Create a school
        create_r = requests.post(f"{BASE_URL}/api/schools", json={
            "name": "TEST_Coords Update School",
            "area": "Velachery",
            "lat": 12.980,
            "lng": 80.220
        })
        school_id = create_r.json()["id"]
        
        # Update coordinates
        update_r = requests.put(f"{BASE_URL}/api/schools/{school_id}", json={
            "lat": 12.990,
            "lng": 80.230
        })
        assert update_r.status_code == 200
        data = update_r.json()
        
        # Verify google_maps updated
        assert "12.99" in data["google_maps"]
        assert "80.23" in data["google_maps"]
        
        self.__class__.coords_id = school_id
    
    def test_update_nonexistent_school(self):
        """Updating non-existent school should return error"""
        r = requests.put(f"{BASE_URL}/api/schools/999999", json={"name": "Ghost School"})
        assert r.status_code == 200  # API returns 200 with error message
        data = r.json()
        assert "error" in data


class TestAdminDelete:
    """Test DELETE /api/schools/{id} - Delete school"""
    
    def test_delete_school_success(self):
        """Delete a school and verify it's removed"""
        # Create a school to delete
        create_r = requests.post(f"{BASE_URL}/api/schools", json={
            "name": "TEST_To Be Deleted School",
            "area": "Guindy"
        })
        school_id = create_r.json()["id"]
        
        # Delete it
        r = requests.delete(f"{BASE_URL}/api/schools/{school_id}")
        assert r.status_code == 200
        data = r.json()
        assert data.get("message") == "Deleted"
        assert data.get("id") == school_id
        
        # Verify it's gone
        search_r = requests.get(f"{BASE_URL}/api/schools?search=TEST_To Be Deleted School")
        found = [s for s in search_r.json() if s["id"] == school_id]
        assert len(found) == 0, "Deleted school should not appear in search"
    
    def test_delete_nonexistent_school(self):
        """Deleting non-existent school should return error"""
        r = requests.delete(f"{BASE_URL}/api/schools/999999")
        assert r.status_code == 200  # API returns 200 with error
        data = r.json()
        assert "error" in data


class TestDemographics:
    """Test GET /api/demographics - Returns demographic data"""
    
    def test_demographics_returns_41_areas(self):
        """Demographics endpoint should return 41 Chennai areas (enriched in iteration 5)"""
        r = requests.get(f"{BASE_URL}/api/demographics")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 41, f"Expected 41 demographic areas, got {len(data)}"
    
    def test_demographics_has_required_fields(self):
        """Each demographic area should have required fields"""
        r = requests.get(f"{BASE_URL}/api/demographics")
        data = r.json()
        
        required_fields = ["area", "lat", "lng", "zone", "population_density", 
                          "avg_household_income", "education_index", "residential_growth"]
        
        for area in data:
            for field in required_fields:
                assert field in area, f"Area {area.get('area', 'unknown')} missing field: {field}"
    
    def test_demographics_valid_coordinates(self):
        """Demographic area coordinates should be in Chennai"""
        r = requests.get(f"{BASE_URL}/api/demographics")
        data = r.json()
        
        for area in data:
            assert 12.7 <= area["lat"] <= 13.3, f"{area['area']} lat out of range: {area['lat']}"
            assert 79.9 <= area["lng"] <= 80.4, f"{area['area']} lng out of range: {area['lng']}"
    
    def test_demographics_income_ranges(self):
        """Household income should be reasonable (in INR)"""
        r = requests.get(f"{BASE_URL}/api/demographics")
        data = r.json()
        
        for area in data:
            income = area["avg_household_income"]
            # Income should be between 6L and 25L per year
            assert 600000 <= income <= 2500000, f"{area['area']} income {income} out of range"
    
    def test_demographics_education_index(self):
        """Education index should be between 0 and 1"""
        r = requests.get(f"{BASE_URL}/api/demographics")
        data = r.json()
        
        for area in data:
            idx = area["education_index"]
            assert 0 <= idx <= 1, f"{area['area']} education_index {idx} not in 0-1 range"


class TestBulkUpload:
    """Test POST /api/schools/upload - Bulk import from Excel"""
    
    def test_upload_missing_file(self):
        """Upload without file should fail"""
        r = requests.post(f"{BASE_URL}/api/schools/upload")
        assert r.status_code == 422  # FastAPI validation error
    
    def test_upload_invalid_format(self):
        """Upload non-Excel file should return error"""
        files = {"file": ("test.txt", b"this is not excel", "text/plain")}
        r = requests.post(f"{BASE_URL}/api/schools/upload", files=files)
        assert r.status_code == 200
        data = r.json()
        assert "error" in data


class TestCleanup:
    """Cleanup test data created during tests"""
    
    def test_cleanup_test_schools(self):
        """Remove all TEST_ prefixed schools"""
        # Get all schools with TEST_ prefix
        r = requests.get(f"{BASE_URL}/api/schools?search=TEST_")
        test_schools = [s for s in r.json() if s.get("name", "").startswith("TEST_")]
        
        deleted = 0
        for school in test_schools:
            del_r = requests.delete(f"{BASE_URL}/api/schools/{school['id']}")
            if del_r.status_code == 200:
                deleted += 1
        
        print(f"Cleaned up {deleted} test schools")
        
        # Verify cleanup
        r2 = requests.get(f"{BASE_URL}/api/schools?search=TEST_")
        remaining = [s for s in r2.json() if s.get("name", "").startswith("TEST_")]
        assert len(remaining) == 0, f"Still have {len(remaining)} test schools remaining"
