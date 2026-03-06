"""
Test Suite for Chennai Schools Intelligence App - Iteration 11
Tests new features:
1) Report Builder - PDF generation with site analysis
2) School Comparison Tool - selecting schools from rankings API

Backend API Tests:
- POST /api/analytics/report generates valid PDF with lat, lng, radius_km
- POST /api/analytics/report returns Content-Type application/pdf
- All existing endpoints still working
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestReportBuilderAPI:
    """Tests for the new Report Builder PDF generation endpoint"""

    def test_report_endpoint_returns_pdf(self):
        """Test POST /api/analytics/report returns a valid PDF"""
        response = requests.post(
            f"{BASE_URL}/api/analytics/report",
            json={"lat": 13.0827, "lng": 80.2707, "radius_km": 5.0}
        )
        assert response.status_code == 200
        assert "application/pdf" in response.headers.get("Content-Type", "")
        # Verify PDF header
        assert response.content[:4] == b"%PDF"
        print(f"✓ Report endpoint returned valid PDF ({len(response.content)} bytes)")

    def test_report_endpoint_with_different_radius(self):
        """Test report generation with different radius values"""
        response = requests.post(
            f"{BASE_URL}/api/analytics/report",
            json={"lat": 13.0827, "lng": 80.2707, "radius_km": 10.0}
        )
        assert response.status_code == 200
        assert "application/pdf" in response.headers.get("Content-Type", "")
        print(f"✓ Report with 10km radius returned valid PDF ({len(response.content)} bytes)")

    def test_report_endpoint_content_disposition(self):
        """Test that report has correct Content-Disposition header for download"""
        response = requests.post(
            f"{BASE_URL}/api/analytics/report",
            json={"lat": 13.0827, "lng": 80.2707, "radius_km": 5.0}
        )
        assert response.status_code == 200
        content_disp = response.headers.get("Content-Disposition", "")
        assert "attachment" in content_disp
        assert "filename=" in content_disp
        assert ".pdf" in content_disp
        print(f"✓ Report has correct Content-Disposition: {content_disp}")

    def test_report_endpoint_minimum_radius(self):
        """Test report generation with minimum radius"""
        response = requests.post(
            f"{BASE_URL}/api/analytics/report",
            json={"lat": 13.0827, "lng": 80.2707, "radius_km": 1.0}
        )
        assert response.status_code == 200
        assert "application/pdf" in response.headers.get("Content-Type", "")
        print(f"✓ Report with 1km radius returned valid PDF")


class TestExistingSchoolsAPIs:
    """Tests to verify all existing Schools APIs still work"""

    def test_schools_api_returns_data(self):
        """Test GET /api/schools returns schools list"""
        response = requests.get(f"{BASE_URL}/api/schools")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        school = data[0]
        assert "id" in school
        assert "name" in school
        assert "board" in school
        print(f"✓ Schools API returned {len(data)} schools")

    def test_schools_meta_api(self):
        """Test GET /api/schools/meta returns metadata"""
        response = requests.get(f"{BASE_URL}/api/schools/meta")
        assert response.status_code == 200
        data = response.json()
        assert "boards" in data
        assert "zones" in data
        assert "fee_tiers" in data
        print(f"✓ Schools Meta API returned metadata")


class TestExistingAnalyticsAPIs:
    """Tests for existing analytics APIs"""

    def test_rankings_api_returns_ranked_schools(self):
        """Test GET /api/analytics/rankings - used by ComparisonPanel"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        school = data[0]
        # Verify ranking structure required by ComparisonPanel
        assert "id" in school
        assert "name" in school
        assert "composite_score" in school
        assert "rank" in school
        assert "score_breakdown" in school
        assert "board" in school
        assert "zone" in school
        assert "fee_tier" in school
        assert "area" in school
        print(f"✓ Rankings API returned {len(data)} schools with full breakdown")
        print(f"  #1: {school['name']} - Score: {school['composite_score']}, Rank: {school['rank']}")

    def test_rankings_api_has_score_breakdown(self):
        """Test rankings API includes score_breakdown for radar charts"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        assert response.status_code == 200
        data = response.json()
        school = data[0]
        breakdown = school["score_breakdown"]
        # Verify all breakdown metrics for radar chart
        assert "fee" in breakdown
        assert "strength" in breakdown
        assert "board" in breakdown
        assert "zone" in breakdown
        assert "tier" in breakdown
        assert "management" in breakdown
        print(f"✓ Rankings includes score_breakdown: {list(breakdown.keys())}")

    def test_recommendations_api(self):
        """Test GET /api/analytics/recommendations returns area recommendations"""
        response = requests.get(f"{BASE_URL}/api/analytics/recommendations")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        rec = data[0]
        assert "area" in rec
        assert "recommendation_score" in rec
        print(f"✓ Recommendations API returned {len(data)} areas")

    def test_charts_api(self):
        """Test GET /api/analytics/charts returns chart data"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        assert response.status_code == 200
        data = response.json()
        assert "board_distribution" in data
        assert "tier_distribution" in data
        assert "zone_distribution" in data
        print(f"✓ Charts API returned all chart datasets")


class TestExistingDemographicsAPI:
    """Tests for demographics API"""

    def test_demographics_api(self):
        """Test GET /api/demographics returns demographic areas"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        print(f"✓ Demographics API returned {len(data)} areas")


class TestExistingPropertyPricesAPI:
    """Tests for property prices API"""

    def test_property_prices_api(self):
        """Test GET /api/property-prices returns property price data"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        price = data[0]
        assert "area" in price
        assert "residential_sqft" in price
        assert "land_sqft" in price
        print(f"✓ Property Prices API returned {len(data)} areas")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
