"""
Tests for new features: Enriched Demographics (41 areas, new fields)
Tests the new demographic fields: literacy_rate, school_age_pct, ward_population, it_corridor, sex_ratio
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestDemographicsEnriched:
    """Test /api/demographics endpoint with enriched fields"""
    
    def test_demographics_returns_62_areas(self):
        """Demographics should return exactly 62 areas (Census India 2011 data)"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 62, f"Expected 62 areas, got {len(data)}"
    
    def test_demographics_has_new_fields(self):
        """Each area should have new enriched fields"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        
        # Required fields including new ones
        required_fields = [
            'area', 'lat', 'lng', 'zone',
            'population_density', 'avg_household_income', 'education_index', 'residential_growth',
            # New fields
            'literacy_rate', 'school_age_pct', 'ward_population', 'it_corridor', 'sex_ratio'
        ]
        
        for area in data:
            for field in required_fields:
                assert field in area, f"Missing field '{field}' in area {area.get('area', 'unknown')}"
    
    def test_demographics_literacy_rate_values(self):
        """Literacy rate should be between 0 and 100"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            literacy = area.get('literacy_rate')
            assert literacy is not None, f"Literacy rate missing for {area['area']}"
            assert 0 < literacy <= 100, f"Invalid literacy rate {literacy} for {area['area']}"
    
    def test_demographics_school_age_pct_values(self):
        """School-age percentage should be reasonable (5-30%)"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            school_age = area.get('school_age_pct')
            assert school_age is not None, f"School-age pct missing for {area['area']}"
            assert 5 <= school_age <= 30, f"Unusual school-age pct {school_age} for {area['area']}"
    
    def test_demographics_ward_population_values(self):
        """Ward population should be positive integers"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            ward_pop = area.get('ward_population')
            assert ward_pop is not None, f"Ward population missing for {area['area']}"
            assert ward_pop > 0, f"Invalid ward population {ward_pop} for {area['area']}"
    
    def test_demographics_it_corridor_boolean(self):
        """IT corridor should be a boolean"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        it_corridor_count = 0
        for area in data:
            it_corridor = area.get('it_corridor')
            assert isinstance(it_corridor, bool), f"IT corridor should be boolean for {area['area']}"
            if it_corridor:
                it_corridor_count += 1
        
        # Verify there are some IT corridor areas
        assert it_corridor_count > 0, "Should have at least one IT corridor area"
        print(f"IT Corridor areas: {it_corridor_count}")
    
    def test_demographics_sex_ratio_values(self):
        """Sex ratio should be reasonable (900-1100)"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        data = response.json()
        
        for area in data:
            sex_ratio = area.get('sex_ratio')
            assert sex_ratio is not None, f"Sex ratio missing for {area['area']}"
            assert 900 <= sex_ratio <= 1100, f"Unusual sex ratio {sex_ratio} for {area['area']}"


class TestSitesEndpoint:
    """Test /api/sites endpoint returns 7 potential sites"""
    
    def test_sites_returns_7(self):
        """Sites should return exactly 7 potential sites"""
        response = requests.get(f"{BASE_URL}/api/sites")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 7, f"Expected 7 sites, got {len(data)}"
    
    def test_sites_have_required_fields(self):
        """Each site should have opportunity score and recommendation fields"""
        response = requests.get(f"{BASE_URL}/api/sites")
        data = response.json()
        
        required_fields = ['id', 'name', 'area', 'lat', 'lng', 'opportunity_score', 'recommended_fee']
        
        for site in data:
            for field in required_fields:
                assert field in site, f"Missing field '{field}' in site {site.get('name', 'unknown')}"


class TestSchoolsEndpoint:
    """Test /api/schools endpoint"""
    
    def test_schools_returns_data(self):
        """Schools endpoint should return schools"""
        response = requests.get(f"{BASE_URL}/api/schools")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0, "Should return at least some schools"
    
    def test_schools_filtering_by_board(self):
        """Should filter schools by board"""
        response = requests.get(f"{BASE_URL}/api/schools?board=CBSE")
        assert response.status_code == 200
        data = response.json()
        for school in data:
            assert school['board'] == 'CBSE', f"Expected CBSE board, got {school['board']}"
    
    def test_schools_filtering_by_zone(self):
        """Should filter schools by zone"""
        response = requests.get(f"{BASE_URL}/api/schools?zone=Central")
        assert response.status_code == 200
        data = response.json()
        for school in data:
            assert school['zone'] == 'Central', f"Expected Central zone, got {school['zone']}"


class TestSchoolsStats:
    """Test /api/schools/stats endpoint"""
    
    def test_stats_endpoint(self):
        """Stats endpoint should return statistics"""
        response = requests.get(f"{BASE_URL}/api/schools/stats")
        assert response.status_code == 200
        data = response.json()
        
        assert 'total' in data
        assert 'board_counts' in data
        assert 'zone_counts' in data
        assert 'tier_counts' in data
        assert 'avg_fee' in data


class TestSchoolsMeta:
    """Test /api/schools/meta endpoint"""
    
    def test_meta_endpoint(self):
        """Meta endpoint should return boards, zones, fee_tiers"""
        response = requests.get(f"{BASE_URL}/api/schools/meta")
        assert response.status_code == 200
        data = response.json()
        
        assert 'boards' in data
        assert 'zones' in data
        assert 'fee_tiers' in data
        assert len(data['boards']) > 0
        assert len(data['zones']) > 0


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
