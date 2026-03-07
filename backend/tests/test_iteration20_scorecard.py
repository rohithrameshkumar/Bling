"""
Iteration 20 - Scorecard Feature Tests
Tests for the new Site Scorecard feature and existing features to ensure no regression
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Module: Scorecard API Tests
class TestScorecardAPI:
    """Tests for GET /api/potential-sites/scorecard endpoint"""
    
    def test_scorecard_returns_data(self):
        """Scorecard API should return a list of sites"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/scorecard")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"PASS: Scorecard returns {len(data)} sites")
    
    def test_scorecard_returns_20_sites(self):
        """Scorecard should return all 20 pipeline sites"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/scorecard")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 20, f"Expected 20 sites, got {len(data)}"
        print("PASS: Scorecard returns exactly 20 sites")
    
    def test_scorecard_sorted_by_composite_score(self):
        """Sites should be sorted by composite_score in descending order"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/scorecard")
        assert response.status_code == 200
        data = response.json()
        scores = [site['composite_score'] for site in data]
        assert scores == sorted(scores, reverse=True), "Sites should be sorted by composite_score descending"
        print(f"PASS: Sites sorted by score - Top score: {scores[0]}, Bottom score: {scores[-1]}")
    
    def test_scorecard_has_rank_field(self):
        """Each site should have a rank field starting from 1"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/scorecard")
        assert response.status_code == 200
        data = response.json()
        ranks = [site['rank'] for site in data]
        expected_ranks = list(range(1, len(data) + 1))
        assert ranks == expected_ranks, f"Ranks should be 1 to {len(data)}, got {ranks}"
        print("PASS: Ranks are sequential from 1 to 20")
    
    def test_scorecard_has_composite_score(self):
        """Each site should have a composite_score (0-100)"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/scorecard")
        assert response.status_code == 200
        data = response.json()
        for site in data:
            assert 'composite_score' in site, f"Site {site.get('id')} missing composite_score"
            score = site['composite_score']
            assert 0 <= score <= 100, f"Score {score} out of range (0-100)"
        print("PASS: All sites have valid composite_score (0-100)")
    
    def test_scorecard_has_breakdown_object(self):
        """Each site should have a breakdown object with all 4 dimensions"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/scorecard")
        assert response.status_code == 200
        data = response.json()
        expected_dimensions = ['financial', 'demographic', 'competition', 'property']
        for site in data:
            assert 'breakdown' in site, f"Site {site.get('id')} missing breakdown"
            breakdown = site['breakdown']
            for dim in expected_dimensions:
                assert dim in breakdown, f"Site {site.get('id')} missing {dim} dimension"
        print("PASS: All sites have breakdown with financial, demographic, competition, property")
    
    def test_scorecard_dimension_scores_and_max(self):
        """Each dimension should have score and max fields"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/scorecard")
        assert response.status_code == 200
        data = response.json()
        expected_max = {'financial': 30, 'demographic': 25, 'competition': 25, 'property': 20}
        for site in data[:5]:  # Check first 5 for performance
            for dim, max_val in expected_max.items():
                dim_data = site['breakdown'][dim]
                assert 'score' in dim_data, f"Missing score in {dim}"
                assert 'max' in dim_data, f"Missing max in {dim}"
                assert dim_data['max'] == max_val, f"{dim} max should be {max_val}, got {dim_data['max']}"
                assert 0 <= dim_data['score'] <= max_val, f"{dim} score out of range"
        print("PASS: Dimension scores and max values are correct (F:30, D:25, C:25, P:20)")
    
    def test_scorecard_required_site_fields(self):
        """Each scorecard entry should have required site fields"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/scorecard")
        assert response.status_code == 200
        data = response.json()
        required_fields = ['id', 'location', 'lat', 'lng', 'priority', 'model']
        for site in data:
            for field in required_fields:
                assert field in site, f"Site {site.get('id')} missing required field {field}"
        print("PASS: All sites have required fields (id, location, lat, lng, priority, model)")
    
    def test_scorecard_financial_breakdown_details(self):
        """Financial breakdown should include payback_years and irr"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/scorecard")
        assert response.status_code == 200
        data = response.json()
        for site in data[:5]:
            fin = site['breakdown']['financial']
            assert 'payback_years' in fin, "Missing payback_years in financial"
            assert 'irr' in fin, "Missing irr in financial"
        print("PASS: Financial breakdown includes payback_years and irr")
    
    def test_scorecard_competition_breakdown_details(self):
        """Competition breakdown should include nearby_schools and radius_km"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/scorecard")
        assert response.status_code == 200
        data = response.json()
        for site in data[:5]:
            comp = site['breakdown']['competition']
            assert 'nearby_schools' in comp, "Missing nearby_schools in competition"
            assert 'radius_km' in comp, "Missing radius_km in competition"
            assert comp['radius_km'] == 5, f"Expected 5km radius, got {comp['radius_km']}"
        print("PASS: Competition breakdown includes nearby_schools, radius_km=5")


# Module: Existing Features Regression Tests
class TestExistingFeaturesRegression:
    """Ensure existing features still work after scorecard addition"""
    
    def test_potential_sites_list_returns_20(self):
        """GET /api/potential-sites should still return 20 sites"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 20, f"Expected 20 sites, got {len(data)}"
        print("PASS: /api/potential-sites returns 20 sites")
    
    def test_schools_api_working(self):
        """GET /api/schools should return schools data"""
        response = requests.get(f"{BASE_URL}/api/schools")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 200, f"Expected >200 schools, got {len(data)}"
        print(f"PASS: /api/schools returns {len(data)} schools")
    
    def test_analytics_quick_insights(self):
        """GET /api/analytics/quick-insights should return data"""
        response = requests.get(f"{BASE_URL}/api/analytics/quick-insights")
        assert response.status_code == 200
        data = response.json()
        assert 'underserved_areas' in data or 'growing_zones' in data, "Missing insights data"
        print("PASS: /api/analytics/quick-insights returns data")
    
    def test_property_prices_api(self):
        """GET /api/property-prices should return property data"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 50, f"Expected >50 areas, got {len(data)}"
        print(f"PASS: /api/property-prices returns {len(data)} areas")
    
    def test_demographics_api(self):
        """GET /api/demographics should return demographics data"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0, "Expected demographics data"
        print(f"PASS: /api/demographics returns {len(data)} entries")


if __name__ == '__main__':
    pytest.main([__file__, '-v', '--tb=short'])
