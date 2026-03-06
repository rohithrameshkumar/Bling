"""
Test demographics API for 12 demographic metrics feature
Tests the 6 NEW derived metrics: schools_in_area, avg_fee_in_area, underserved_score,
residential_growth_score, it_corridor_score
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')


class TestDemographicsAPI:
    """Test GET /api/demographics endpoint with all 12 metrics"""

    def test_demographics_returns_62_areas(self):
        """Verify demographics endpoint returns all 62 areas (Census 2011 data)"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 62, f"Expected 62 areas from Census data, got {len(data)}"

    def test_demographics_has_original_6_fields(self):
        """Verify original 6 demographic fields are present"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        
        original_fields = [
            "population_density",
            "avg_household_income", 
            "education_index",
            "school_age_pct",
            "literacy_rate",
            "ward_population"
        ]
        
        first_area = data[0]
        for field in original_fields:
            assert field in first_area, f"Missing original field: {field}"
            assert first_area[field] is not None, f"Field {field} is None"

    def test_demographics_has_new_derived_fields(self):
        """Verify 5 NEW derived metric fields are present"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        
        new_fields = [
            "schools_in_area",
            "avg_fee_in_area",
            "underserved_score",
            "residential_growth_score",
            "it_corridor_score"
        ]
        
        for area in data:
            for field in new_fields:
                assert field in area, f"Missing new field '{field}' in area '{area.get('area', 'unknown')}'"

    def test_sex_ratio_field_present(self):
        """Verify sex_ratio field is present (part of 12 metrics)"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        
        for area in data:
            assert "sex_ratio" in area, f"Missing sex_ratio in area '{area.get('area', 'unknown')}'"

    def test_schools_in_area_values(self):
        """Verify schools_in_area field has valid integer values"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            assert isinstance(area["schools_in_area"], int), f"schools_in_area should be int in {area['area']}"
            assert area["schools_in_area"] >= 0, f"schools_in_area should be >= 0 in {area['area']}"

    def test_avg_fee_in_area_values(self):
        """Verify avg_fee_in_area field has valid numeric values"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            assert isinstance(area["avg_fee_in_area"], (int, float)), f"avg_fee_in_area should be numeric in {area['area']}"
            assert area["avg_fee_in_area"] >= 0, f"avg_fee_in_area should be >= 0 in {area['area']}"

    def test_underserved_score_values(self):
        """Verify underserved_score field has valid float values"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            assert isinstance(area["underserved_score"], (int, float)), f"underserved_score should be numeric in {area['area']}"
            # Score formula: (school_age_pct / schools_count) * 10
            # Should be positive
            assert area["underserved_score"] > 0, f"underserved_score should be > 0 in {area['area']}"

    def test_residential_growth_score_values(self):
        """Verify residential_growth_score maps to 1-4 range"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        # Growth map: Low=1, Moderate=2, High=3, Very High=4
        valid_scores = {1, 2, 3, 4}
        for area in data:
            assert area["residential_growth_score"] in valid_scores, \
                f"Invalid residential_growth_score {area['residential_growth_score']} in {area['area']}"

    def test_it_corridor_score_values(self):
        """Verify it_corridor_score is 0 or 1"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            assert area["it_corridor_score"] in [0, 1], \
                f"it_corridor_score should be 0 or 1 in {area['area']}, got {area['it_corridor_score']}"

    def test_demographics_area_metadata(self):
        """Verify each area has required metadata"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            assert "area" in area and area["area"], f"Missing area name"
            assert "lat" in area and isinstance(area["lat"], (int, float))
            assert "lng" in area and isinstance(area["lng"], (int, float))
            assert "zone" in area and area["zone"]

    def test_all_12_metrics_present(self):
        """Verify all 12 demographic metrics that should be selectable in sidebar"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        all_12_metrics = [
            "population_density",      # 1. Population Density
            "avg_household_income",    # 2. Household Income
            "education_index",         # 3. Education Index
            "school_age_pct",          # 4. School-Age Pop. %
            "literacy_rate",           # 5. Literacy Rate
            "ward_population",         # 6. Ward Population
            "sex_ratio",               # 7. Sex Ratio
            "residential_growth_score",# 8. Residential Growth
            "it_corridor_score",       # 9. IT Corridor
            "schools_in_area",         # 10. Schools in Area
            "avg_fee_in_area",         # 11. Avg Fee in Area
            "underserved_score"        # 12. Under-served Score
        ]
        
        first_area = data[0]
        for metric in all_12_metrics:
            assert metric in first_area, f"Missing metric: {metric}"
            
        print(f"All 12 metrics verified: {all_12_metrics}")
