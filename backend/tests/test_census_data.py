"""
Test Census India 2011 data integration for demographics API
Tests: 62 areas (from 155 wards), census_2011_population, projected_2026_population, 
data_source field, and 14 total demographic metrics organized in 4 groups
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')


class TestCensusDataIntegration:
    """Test GET /api/demographics with real Census India 2011 data"""

    def test_demographics_returns_62_areas(self):
        """Verify demographics returns 62 neighborhood areas (from 155 wards)"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 62, f"Expected 62 areas from Census data, got {len(data)}"

    def test_census_2011_population_field(self):
        """Verify census_2011_population field is present and valid"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            assert "census_2011_population" in area, f"Missing census_2011_population in {area.get('area')}"
            assert isinstance(area["census_2011_population"], int), f"census_2011_population should be int"
            assert area["census_2011_population"] > 0, f"census_2011_population should be > 0"

    def test_projected_2026_population_field(self):
        """Verify projected_2026_population field is present and valid"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            assert "projected_2026_population" in area, f"Missing projected_2026_population in {area.get('area')}"
            assert isinstance(area["projected_2026_population"], int), f"projected_2026_population should be int"
            assert area["projected_2026_population"] > 0, f"projected_2026_population should be > 0"
            # 2026 projection should generally be >= 2011 population
            assert area["projected_2026_population"] >= area["census_2011_population"], \
                f"2026 projection should be >= 2011 population in {area['area']}"

    def test_data_source_field_contains_census_india_2011(self):
        """Verify data_source field mentions Census India 2011"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            assert "data_source" in area, f"Missing data_source in {area.get('area')}"
            assert "Census India 2011" in area["data_source"], \
                f"data_source should mention 'Census India 2011' in {area['area']}"

    def test_ward_count_field(self):
        """Verify ward_count field shows number of wards in area"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            assert "ward_count" in area, f"Missing ward_count in {area.get('area')}"
            assert isinstance(area["ward_count"], int), f"ward_count should be int"
            assert area["ward_count"] >= 1, f"ward_count should be >= 1"

    def test_schools_derived_metrics_still_work(self):
        """Verify school-derived metrics (enriched at runtime) still work"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        school_metrics = ["schools_in_area", "avg_fee_in_area", "underserved_score"]
        for area in data:
            for metric in school_metrics:
                assert metric in area, f"Missing {metric} in {area.get('area')}"
                assert isinstance(area[metric], (int, float)), f"{metric} should be numeric"
                assert area[metric] >= 0, f"{metric} should be >= 0"


class TestAll14Metrics:
    """Test all 14 demographic metrics organized in 4 groups"""

    def test_census_data_group_metrics(self):
        """Test CENSUS DATA group: Population Density, Census 2011, Projected 2026, Ward Population"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        census_metrics = ["population_density", "census_2011_population", "projected_2026_population", "ward_population"]
        for area in data[:5]:  # Check first 5 areas
            for metric in census_metrics:
                assert metric in area, f"Missing {metric} in {area.get('area')}"
                assert area[metric] is not None, f"{metric} is None"
        print(f"Census data group metrics verified: {census_metrics}")

    def test_socio_economic_group_metrics(self):
        """Test SOCIO-ECONOMIC group: Income, Education Index, School-Age %, Literacy, Sex Ratio"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        socio_metrics = ["avg_household_income", "education_index", "school_age_pct", "literacy_rate", "sex_ratio"]
        for area in data[:5]:
            for metric in socio_metrics:
                assert metric in area, f"Missing {metric} in {area.get('area')}"
                assert area[metric] is not None, f"{metric} is None"
        print(f"Socio-economic group metrics verified: {socio_metrics}")

    def test_market_analysis_group_metrics(self):
        """Test MARKET ANALYSIS group: Residential Growth, IT Corridor"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        market_metrics = ["residential_growth_score", "it_corridor_score"]
        for area in data[:5]:
            for metric in market_metrics:
                assert metric in area, f"Missing {metric} in {area.get('area')}"
        print(f"Market analysis group metrics verified: {market_metrics}")

    def test_school_metrics_group(self):
        """Test SCHOOL METRICS group: Schools in Area, Avg Fee, Under-served Score"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        school_metrics = ["schools_in_area", "avg_fee_in_area", "underserved_score"]
        for area in data[:5]:
            for metric in school_metrics:
                assert metric in area, f"Missing {metric} in {area.get('area')}"
        print(f"School metrics group verified: {school_metrics}")

    def test_all_14_metrics_present(self):
        """Verify all 14 metrics are present for sidebar radio buttons"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        all_14_metrics = [
            # Census Data (4)
            "population_density", "census_2011_population", "projected_2026_population", "ward_population",
            # Socio-Economic (5)
            "avg_household_income", "education_index", "school_age_pct", "literacy_rate", "sex_ratio",
            # Market Analysis (2)
            "residential_growth_score", "it_corridor_score",
            # School Metrics (3)
            "schools_in_area", "avg_fee_in_area", "underserved_score"
        ]
        
        first_area = data[0]
        missing = [m for m in all_14_metrics if m not in first_area]
        assert len(missing) == 0, f"Missing metrics: {missing}"
        print(f"All 14 metrics verified: {all_14_metrics}")


class TestExistingFeaturesStillWork:
    """Test that existing features (filters, heatmap, admin) still work"""

    def test_schools_api_works(self):
        """GET /api/schools returns schools list"""
        response = requests.get(f"{BASE_URL}/api/schools")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0, "Schools list should not be empty"

    def test_schools_stats_works(self):
        """GET /api/schools/stats returns statistics"""
        response = requests.get(f"{BASE_URL}/api/schools/stats")
        assert response.status_code == 200
        data = response.json()
        assert "total" in data
        assert "board_counts" in data
        assert "zone_counts" in data
        assert "tier_counts" in data
        assert "avg_fee" in data

    def test_sites_api_works(self):
        """GET /api/sites returns potential sites"""
        response = requests.get(f"{BASE_URL}/api/sites")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)

    def test_schools_meta_works(self):
        """GET /api/schools/meta returns filter options"""
        response = requests.get(f"{BASE_URL}/api/schools/meta")
        assert response.status_code == 200
        data = response.json()
        assert "boards" in data
        assert "zones" in data
        assert "fee_tiers" in data

    def test_schools_filtering_works(self):
        """GET /api/schools with filter params"""
        response = requests.get(f"{BASE_URL}/api/schools?board=CBSE&limit=10")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        for school in data:
            assert school["board"] == "CBSE"
