"""
Iteration 12 Tests: Custom Report Builder, Advanced Analytics Dashboard, React Context API
Tests cover:
1. /api/reports/generate - Custom PDF report with section selection
2. /api/analytics/charts - Advanced analytics data for scatter, treemap, area, line, radial charts
3. Existing core APIs validation
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestReportGeneratorWithSections:
    """Test PDF report generation with section selection"""
    
    def test_report_with_all_sections(self):
        """Test report with all sections enabled"""
        response = requests.post(f"{BASE_URL}/api/reports/generate", json={
            "lat": 13.0827,
            "lng": 80.2707,
            "radius_km": 5,
            "sections": {
                "executive_summary": True,
                "key_metrics": True,
                "competition_analysis": True,
                "property_prices": True,
                "demographics": True,
                "school_list": True
            }
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.headers.get("content-type") == "application/pdf"
        assert b"%PDF" in response.content[:20], "Response is not a valid PDF"
        print("PASS: Report generated with all sections")
    
    def test_report_with_only_executive_summary(self):
        """Test report with only executive summary"""
        response = requests.post(f"{BASE_URL}/api/reports/generate", json={
            "lat": 13.0827,
            "lng": 80.2707,
            "radius_km": 3,
            "sections": {
                "executive_summary": True,
                "key_metrics": False,
                "competition_analysis": False,
                "property_prices": False,
                "demographics": False,
                "school_list": False
            }
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.headers.get("content-type") == "application/pdf"
        print("PASS: Report generated with only executive summary")
    
    def test_report_with_partial_sections(self):
        """Test report with partial sections (3 of 6)"""
        response = requests.post(f"{BASE_URL}/api/reports/generate", json={
            "lat": 12.9716,
            "lng": 80.2207,
            "radius_km": 7,
            "sections": {
                "executive_summary": True,
                "key_metrics": True,
                "competition_analysis": True,
                "property_prices": False,
                "demographics": False,
                "school_list": False
            }
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.headers.get("content-type") == "application/pdf"
        print("PASS: Report generated with partial sections")
    
    def test_report_without_sections_defaults_all(self):
        """Test report without sections parameter defaults to all sections"""
        response = requests.post(f"{BASE_URL}/api/reports/generate", json={
            "lat": 13.0827,
            "lng": 80.2707,
            "radius_km": 5
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.headers.get("content-type") == "application/pdf"
        print("PASS: Report defaults to all sections when none specified")
    
    def test_report_content_disposition(self):
        """Test that response has proper filename"""
        response = requests.post(f"{BASE_URL}/api/reports/generate", json={
            "lat": 13.0827,
            "lng": 80.2707,
            "radius_km": 5,
            "sections": {
                "executive_summary": True,
                "key_metrics": True,
                "competition_analysis": True,
                "property_prices": True,
                "demographics": True,
                "school_list": True
            }
        })
        assert response.status_code == 200
        content_disposition = response.headers.get("content-disposition", "")
        assert "attachment" in content_disposition.lower(), "Should have attachment header"
        assert ".pdf" in content_disposition.lower(), "Should have PDF extension in filename"
        print("PASS: Report has proper content-disposition header")


class TestAnalyticsChartsEndpoint:
    """Test /api/analytics/charts endpoint for advanced visualizations"""
    
    def test_charts_endpoint_returns_200(self):
        """Test charts endpoint status"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("PASS: Charts endpoint returns 200")
    
    def test_charts_has_board_distribution(self):
        """Test charts has board distribution for pie chart"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        assert "board_distribution" in data, "Missing board_distribution"
        assert len(data["board_distribution"]) > 0, "board_distribution is empty"
        assert "name" in data["board_distribution"][0], "Missing name in board_distribution"
        assert "value" in data["board_distribution"][0], "Missing value in board_distribution"
        print(f"PASS: board_distribution has {len(data['board_distribution'])} items")
    
    def test_charts_has_tier_distribution(self):
        """Test charts has tier distribution for radial bar chart"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        assert "tier_distribution" in data, "Missing tier_distribution"
        assert len(data["tier_distribution"]) > 0, "tier_distribution is empty"
        assert "name" in data["tier_distribution"][0], "Missing name in tier_distribution"
        assert "value" in data["tier_distribution"][0], "Missing value in tier_distribution"
        print(f"PASS: tier_distribution has {len(data['tier_distribution'])} items")
    
    def test_charts_has_zone_distribution(self):
        """Test charts has zone distribution for bar chart"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        assert "zone_distribution" in data, "Missing zone_distribution"
        assert len(data["zone_distribution"]) > 0, "zone_distribution is empty"
        print(f"PASS: zone_distribution has {len(data['zone_distribution'])} items")
    
    def test_charts_has_fee_by_zone(self):
        """Test charts has fee_by_zone for scatter/line charts"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        assert "fee_by_zone" in data, "Missing fee_by_zone"
        assert len(data["fee_by_zone"]) > 0, "fee_by_zone is empty"
        item = data["fee_by_zone"][0]
        assert "zone" in item, "Missing zone in fee_by_zone"
        assert "avg_fee" in item, "Missing avg_fee in fee_by_zone"
        assert "count" in item, "Missing count in fee_by_zone"
        print(f"PASS: fee_by_zone has {len(data['fee_by_zone'])} items with zone, avg_fee, count")
    
    def test_charts_has_fee_by_board(self):
        """Test charts has fee_by_board for comparison charts"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        assert "fee_by_board" in data, "Missing fee_by_board"
        assert len(data["fee_by_board"]) > 0, "fee_by_board is empty"
        item = data["fee_by_board"][0]
        assert "board" in item, "Missing board in fee_by_board"
        assert "avg_fee" in item, "Missing avg_fee in fee_by_board"
        assert "count" in item, "Missing count in fee_by_board"
        print(f"PASS: fee_by_board has {len(data['fee_by_board'])} items with board, avg_fee, count")
    
    def test_charts_has_top_areas(self):
        """Test charts has top_areas for treemap visualization"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        assert "top_areas" in data, "Missing top_areas"
        assert len(data["top_areas"]) > 0, "top_areas is empty"
        item = data["top_areas"][0]
        assert "area" in item, "Missing area in top_areas"
        assert "count" in item, "Missing count in top_areas"
        print(f"PASS: top_areas has {len(data['top_areas'])} items for treemap")
    
    def test_charts_has_fee_histogram(self):
        """Test charts has fee_histogram for area chart"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        assert "fee_histogram" in data, "Missing fee_histogram"
        assert len(data["fee_histogram"]) > 0, "fee_histogram is empty"
        item = data["fee_histogram"][0]
        assert "range" in item, "Missing range in fee_histogram"
        assert "count" in item, "Missing count in fee_histogram"
        print(f"PASS: fee_histogram has {len(data['fee_histogram'])} items for area chart")
    
    def test_charts_has_total_schools(self):
        """Test charts has total_schools count"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        assert "total_schools" in data, "Missing total_schools"
        assert isinstance(data["total_schools"], int), "total_schools should be int"
        assert data["total_schools"] > 0, "total_schools should be > 0"
        print(f"PASS: total_schools = {data['total_schools']}")


class TestCoreAPIs:
    """Test core API endpoints are still working"""
    
    def test_schools_endpoint(self):
        """Test schools endpoint returns data"""
        response = requests.get(f"{BASE_URL}/api/schools")
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 300, f"Expected >= 300 schools, got {len(data)}"
        print(f"PASS: /api/schools returns {len(data)} schools")
    
    def test_schools_meta_endpoint(self):
        """Test schools meta endpoint"""
        response = requests.get(f"{BASE_URL}/api/schools/meta")
        assert response.status_code == 200
        data = response.json()
        assert "boards" in data
        assert "zones" in data
        assert "fee_tiers" in data
        print(f"PASS: /api/schools/meta returns {len(data['boards'])} boards, {len(data['zones'])} zones")
    
    def test_demographics_endpoint(self):
        """Test demographics endpoint"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0, "Demographics should not be empty"
        print(f"PASS: /api/demographics returns {len(data)} areas")
    
    def test_property_prices_endpoint(self):
        """Test property prices endpoint"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0, "Property prices should not be empty"
        print(f"PASS: /api/property-prices returns {len(data)} entries")
    
    def test_analytics_rankings(self):
        """Test analytics rankings endpoint"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0, "Rankings should not be empty"
        assert "rank" in data[0], "Missing rank in rankings"
        assert "composite_score" in data[0], "Missing composite_score in rankings"
        print(f"PASS: /api/analytics/rankings returns {len(data)} ranked schools")
    
    def test_analytics_recommendations(self):
        """Test analytics recommendations endpoint"""
        response = requests.get(f"{BASE_URL}/api/analytics/recommendations")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0, "Recommendations should not be empty"
        assert "recommendation_score" in data[0], "Missing recommendation_score"
        print(f"PASS: /api/analytics/recommendations returns {len(data)} recommendations")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
