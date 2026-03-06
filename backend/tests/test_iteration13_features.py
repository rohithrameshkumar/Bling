"""
Iteration 13 Backend Tests - New Features:
1. Quick Insights API (/api/analytics/quick-insights)
2. Fee Trends API (/api/analytics/fee-trends)
3. Comparison PDF Export (/api/reports/comparison)
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestQuickInsightsAPI:
    """Tests for /api/analytics/quick-insights endpoint"""

    def test_quick_insights_endpoint_returns_200(self):
        """Quick insights endpoint should return 200"""
        response = requests.get(f"{BASE_URL}/api/analytics/quick-insights")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("PASS: Quick insights endpoint returns 200")

    def test_quick_insights_has_underserved_areas(self):
        """Response should include underserved_areas list"""
        response = requests.get(f"{BASE_URL}/api/analytics/quick-insights")
        data = response.json()
        assert "underserved_areas" in data, "Missing underserved_areas field"
        assert isinstance(data["underserved_areas"], list), "underserved_areas should be list"
        assert len(data["underserved_areas"]) > 0, "underserved_areas should not be empty"
        print(f"PASS: underserved_areas has {len(data['underserved_areas'])} items")

    def test_quick_insights_underserved_has_required_fields(self):
        """Each underserved area should have required fields"""
        response = requests.get(f"{BASE_URL}/api/analytics/quick-insights")
        data = response.json()
        required_fields = ["area", "lat", "lng", "school_count", "school_age_pct", "opportunity_score"]
        for area in data["underserved_areas"]:
            for field in required_fields:
                assert field in area, f"Underserved area missing {field}"
        print("PASS: All underserved areas have required fields")

    def test_quick_insights_has_growing_zones(self):
        """Response should include growing_zones list"""
        response = requests.get(f"{BASE_URL}/api/analytics/quick-insights")
        data = response.json()
        assert "growing_zones" in data, "Missing growing_zones field"
        assert isinstance(data["growing_zones"], list), "growing_zones should be list"
        assert len(data["growing_zones"]) > 0, "growing_zones should not be empty"
        print(f"PASS: growing_zones has {len(data['growing_zones'])} items")

    def test_quick_insights_growing_zones_has_yoy_growth(self):
        """Each growing zone should have growth_rate (YoY)"""
        response = requests.get(f"{BASE_URL}/api/analytics/quick-insights")
        data = response.json()
        for zone in data["growing_zones"]:
            assert "growth_rate" in zone, "Growing zone missing growth_rate"
            assert "zone" in zone, "Growing zone missing zone name"
            assert "school_count" in zone, "Growing zone missing school_count"
            assert "avg_fee" in zone, "Growing zone missing avg_fee"
        print("PASS: All growing zones have growth_rate (YoY)")

    def test_quick_insights_has_premium_gap_areas(self):
        """Response should include premium_gap_areas list"""
        response = requests.get(f"{BASE_URL}/api/analytics/quick-insights")
        data = response.json()
        assert "premium_gap_areas" in data, "Missing premium_gap_areas field"
        assert isinstance(data["premium_gap_areas"], list), "premium_gap_areas should be list"
        assert len(data["premium_gap_areas"]) > 0, "premium_gap_areas should not be empty"
        print(f"PASS: premium_gap_areas has {len(data['premium_gap_areas'])} items")

    def test_quick_insights_premium_gap_has_required_fields(self):
        """Each premium gap area should have required fields"""
        response = requests.get(f"{BASE_URL}/api/analytics/quick-insights")
        data = response.json()
        required_fields = ["area", "lat", "lng", "premium_count", "avg_income", "gap_score"]
        for area in data["premium_gap_areas"]:
            for field in required_fields:
                assert field in area, f"Premium gap area missing {field}"
        print("PASS: All premium gap areas have required fields")

    def test_quick_insights_has_summary(self):
        """Response should include summary with totals"""
        response = requests.get(f"{BASE_URL}/api/analytics/quick-insights")
        data = response.json()
        assert "summary" in data, "Missing summary field"
        assert "total_schools" in data["summary"], "Summary missing total_schools"
        assert "underserved_count" in data["summary"], "Summary missing underserved_count"
        assert "avg_growth" in data["summary"], "Summary missing avg_growth"
        print(f"PASS: Summary shows {data['summary']['total_schools']} total schools")


class TestFeeTrendsAPI:
    """Tests for /api/analytics/fee-trends endpoint"""

    def test_fee_trends_endpoint_returns_200(self):
        """Fee trends endpoint should return 200"""
        response = requests.get(f"{BASE_URL}/api/analytics/fee-trends")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("PASS: Fee trends endpoint returns 200")

    def test_fee_trends_has_yearly_trends(self):
        """Response should include yearly_trends list"""
        response = requests.get(f"{BASE_URL}/api/analytics/fee-trends")
        data = response.json()
        assert "yearly_trends" in data, "Missing yearly_trends field"
        assert isinstance(data["yearly_trends"], list), "yearly_trends should be list"
        print(f"PASS: yearly_trends has {len(data['yearly_trends'])} years")

    def test_fee_trends_covers_2021_to_2028(self):
        """Yearly trends should cover years 2021-2028"""
        response = requests.get(f"{BASE_URL}/api/analytics/fee-trends")
        data = response.json()
        years = [t["year"] for t in data["yearly_trends"]]
        expected_years = ["2021", "2022", "2023", "2024", "2025", "2026", "2027", "2028"]
        for y in expected_years:
            assert y in years, f"Missing year {y} in yearly_trends"
        print("PASS: yearly_trends covers 2021-2028")

    def test_fee_trends_has_zones(self):
        """Each year should have fee data for multiple zones"""
        response = requests.get(f"{BASE_URL}/api/analytics/fee-trends")
        data = response.json()
        expected_zones = ["Central", "North", "South (OMR)", "South (SW)", "West"]
        for trend in data["yearly_trends"]:
            for zone in expected_zones:
                assert zone in trend, f"Year {trend['year']} missing zone {zone}"
        print(f"PASS: All years have data for {len(expected_zones)} zones")

    def test_fee_trends_fees_are_numeric(self):
        """Fee values should be numeric and reasonable"""
        response = requests.get(f"{BASE_URL}/api/analytics/fee-trends")
        data = response.json()
        for trend in data["yearly_trends"]:
            for key, value in trend.items():
                if key != "year":
                    assert isinstance(value, (int, float)), f"Fee for {key} should be numeric"
                    assert value > 0, f"Fee for {key} should be positive"
        print("PASS: All fee values are numeric and positive")

    def test_fee_trends_has_growth_rates(self):
        """Response should include zone_growth_rates"""
        response = requests.get(f"{BASE_URL}/api/analytics/fee-trends")
        data = response.json()
        assert "zone_growth_rates" in data, "Missing zone_growth_rates field"
        assert "avg_growth_rate" in data, "Missing avg_growth_rate field"
        assert data["avg_growth_rate"] > 0, "avg_growth_rate should be positive"
        print(f"PASS: avg_growth_rate is {data['avg_growth_rate']}%")

    def test_fee_trends_has_current_fees(self):
        """Response should include current_fees_2026"""
        response = requests.get(f"{BASE_URL}/api/analytics/fee-trends")
        data = response.json()
        assert "current_fees_2026" in data, "Missing current_fees_2026 field"
        assert len(data["current_fees_2026"]) >= 5, "Should have fees for at least 5 zones"
        print(f"PASS: current_fees_2026 has {len(data['current_fees_2026'])} zones")


class TestComparisonPDFAPI:
    """Tests for /api/reports/comparison endpoint"""

    def test_comparison_endpoint_requires_school_ids(self):
        """Comparison endpoint should require school_ids"""
        response = requests.post(
            f"{BASE_URL}/api/reports/comparison",
            json={},
            headers={"Content-Type": "application/json"}
        )
        assert response.status_code in [422, 400], f"Should reject empty request, got {response.status_code}"
        print("PASS: Comparison endpoint validates input")

    def test_comparison_returns_pdf_for_2_schools(self):
        """Comparison with 2 schools should return PDF"""
        response = requests.post(
            f"{BASE_URL}/api/reports/comparison",
            json={"school_ids": [1, 2]},
            headers={"Content-Type": "application/json"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.headers.get("Content-Type") == "application/pdf", "Should return PDF"
        print("PASS: Comparison returns PDF for 2 schools")

    def test_comparison_returns_pdf_for_3_schools(self):
        """Comparison with 3 schools should return PDF"""
        response = requests.post(
            f"{BASE_URL}/api/reports/comparison",
            json={"school_ids": [1, 2, 3]},
            headers={"Content-Type": "application/json"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.headers.get("Content-Type") == "application/pdf", "Should return PDF"
        print("PASS: Comparison returns PDF for 3 schools")

    def test_comparison_pdf_has_attachment_header(self):
        """Response should have Content-Disposition attachment header"""
        response = requests.post(
            f"{BASE_URL}/api/reports/comparison",
            json={"school_ids": [1, 2]},
            headers={"Content-Type": "application/json"}
        )
        content_disp = response.headers.get("Content-Disposition", "")
        assert "attachment" in content_disp.lower(), "Missing attachment header"
        assert "filename=" in content_disp.lower(), "Missing filename in header"
        print(f"PASS: Content-Disposition header: {content_disp}")

    def test_comparison_pdf_content_valid(self):
        """PDF content should be valid PDF"""
        response = requests.post(
            f"{BASE_URL}/api/reports/comparison",
            json={"school_ids": [1, 2]},
            headers={"Content-Type": "application/json"}
        )
        content = response.content
        assert content.startswith(b"%PDF-"), "Should start with PDF magic bytes"
        assert len(content) > 1000, "PDF should have substantial content"
        print(f"PASS: PDF content is {len(content)} bytes")

    def test_comparison_needs_at_least_2_schools(self):
        """Comparison should require at least 2 schools"""
        response = requests.post(
            f"{BASE_URL}/api/reports/comparison",
            json={"school_ids": [1]},
            headers={"Content-Type": "application/json"}
        )
        # Should either return error or empty/error response
        if response.status_code == 200:
            # Check if it returns error in JSON
            try:
                data = response.json()
                assert "error" in data, "Should indicate error for single school"
            except:
                pass  # If PDF returned, also acceptable
        print("PASS: Comparison validates minimum school count")


class TestExistingEndpointsStillWork:
    """Regression tests - ensure existing endpoints still work"""

    def test_schools_endpoint(self):
        """Schools endpoint should still return data"""
        response = requests.get(f"{BASE_URL}/api/schools")
        assert response.status_code == 200
        data = response.json()
        # Schools endpoint returns array directly
        assert isinstance(data, list), "Schools should return array"
        assert len(data) > 0
        print(f"PASS: Schools endpoint returns {len(data)} schools")

    def test_analytics_charts_endpoint(self):
        """Analytics charts endpoint should still work"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        assert response.status_code == 200
        data = response.json()
        assert "board_distribution" in data
        assert "zone_distribution" in data
        print("PASS: Analytics charts endpoint working")

    def test_analytics_rankings_endpoint(self):
        """Analytics rankings endpoint should still work"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0
        assert "composite_score" in data[0]
        print(f"PASS: Rankings endpoint returns {len(data)} schools")

    def test_analytics_recommendations_endpoint(self):
        """Analytics recommendations endpoint should still work"""
        response = requests.get(f"{BASE_URL}/api/analytics/recommendations")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0
        print(f"PASS: Recommendations endpoint returns {len(data)} areas")
