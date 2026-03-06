"""
Test Suite for Chennai Schools Intelligence App - Iteration 10
Tests new features: Base Map Selector and Multi-select Demographics

Backend API Tests:
- All existing APIs (/api/schools, /api/analytics/recommendations, /api/analytics/rankings, /api/analytics/charts)
- Schools API with filters
- Demographics API
- Sites API
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestExistingAPIs:
    """Tests to verify all existing APIs still work"""

    def test_schools_api_returns_data(self):
        """Test GET /api/schools returns schools list"""
        response = requests.get(f"{BASE_URL}/api/schools")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        # Verify school structure
        school = data[0]
        assert "id" in school
        assert "name" in school
        assert "board" in school
        assert "lat" in school
        assert "lng" in school
        print(f"✓ Schools API returned {len(data)} schools")

    def test_schools_api_with_board_filter(self):
        """Test GET /api/schools with board filter"""
        response = requests.get(f"{BASE_URL}/api/schools?board=CBSE")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        # Verify all returned schools are CBSE
        for school in data:
            assert "CBSE" in school["board"]
        print(f"✓ Schools API with CBSE filter returned {len(data)} schools")

    def test_schools_meta_api(self):
        """Test GET /api/schools/meta returns metadata"""
        response = requests.get(f"{BASE_URL}/api/schools/meta")
        assert response.status_code == 200
        data = response.json()
        assert "boards" in data
        assert "zones" in data
        assert "fee_tiers" in data
        print(f"✓ Schools Meta API returned boards: {data['boards']}")

    def test_schools_stats_api(self):
        """Test GET /api/schools/stats returns statistics"""
        response = requests.get(f"{BASE_URL}/api/schools/stats")
        assert response.status_code == 200
        data = response.json()
        assert "total" in data
        assert data["total"] > 0
        print(f"✓ Schools Stats API returned total: {data['total']}")


class TestAnalyticsAPIs:
    """Tests for analytics APIs"""

    def test_recommendations_api(self):
        """Test GET /api/analytics/recommendations returns recommendations"""
        response = requests.get(f"{BASE_URL}/api/analytics/recommendations")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        # Verify recommendation structure
        rec = data[0]
        assert "area" in rec
        assert "recommendation_score" in rec
        assert "factors" in rec
        print(f"✓ Recommendations API returned {len(data)} areas")
        print(f"  Top recommendation: {rec['area']} with score {rec['recommendation_score']}")

    def test_rankings_api(self):
        """Test GET /api/analytics/rankings returns school rankings"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        # Verify ranking structure
        school = data[0]
        assert "id" in school
        assert "name" in school
        assert "composite_score" in school
        assert "rank" in school
        print(f"✓ Rankings API returned {len(data)} schools")
        print(f"  #1 ranked: {school['name']} with score {school['composite_score']}")

    def test_charts_api(self):
        """Test GET /api/analytics/charts returns chart data"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        assert response.status_code == 200
        data = response.json()
        assert "board_distribution" in data
        assert "tier_distribution" in data
        assert "zone_distribution" in data
        assert "fee_by_zone" in data
        assert "fee_by_board" in data
        print(f"✓ Charts API returned all chart datasets")
        print(f"  Board distribution: {len(data['board_distribution'])} categories")


class TestDemographicsAPI:
    """Tests for demographics API"""

    def test_demographics_api(self):
        """Test GET /api/demographics returns demographic areas"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        # Verify demographic structure
        area = data[0]
        assert "area" in area
        assert "lat" in area
        assert "lng" in area
        # Check for demographic metrics
        assert "population_density" in area
        print(f"✓ Demographics API returned {len(data)} areas")


class TestSitesAPI:
    """Tests for potential sites API"""

    def test_sites_api(self):
        """Test GET /api/sites returns potential school sites"""
        response = requests.get(f"{BASE_URL}/api/sites")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        # Verify site structure
        site = data[0]
        assert "id" in site
        assert "name" in site
        assert "lat" in site
        assert "lng" in site
        assert "opportunity_score" in site
        print(f"✓ Sites API returned {len(data)} potential sites")


class TestPropertyPricesAPI:
    """Tests for property prices API"""

    def test_property_prices_api(self):
        """Test GET /api/property-prices returns property price data"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        print(f"✓ Property Prices API returned {len(data)} areas")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
