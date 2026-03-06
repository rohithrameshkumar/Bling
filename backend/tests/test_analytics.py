"""
Test suite for Analytics API endpoints (new in iteration 9)
- GET /api/analytics/recommendations - Site recommendation engine
- GET /api/analytics/rankings - School rankings with composite scores
- GET /api/analytics/charts - Chart data for analytics dashboard
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestAnalyticsRecommendations:
    """Tests for /api/analytics/recommendations endpoint"""

    def test_recommendations_returns_list(self):
        """Verify recommendations endpoint returns a list of areas"""
        response = requests.get(f"{BASE_URL}/api/analytics/recommendations")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0, "Should return at least one recommendation"

    def test_recommendations_count_is_62(self):
        """Should return 62 areas (matching demographics data)"""
        response = requests.get(f"{BASE_URL}/api/analytics/recommendations")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 62, f"Expected 62 areas, got {len(data)}"

    def test_recommendations_structure(self):
        """Each recommendation should have required fields"""
        response = requests.get(f"{BASE_URL}/api/analytics/recommendations")
        data = response.json()
        rec = data[0]
        
        # Required fields
        assert "area" in rec
        assert "lat" in rec
        assert "lng" in rec
        assert "zone" in rec
        assert "school_count" in rec
        assert "recommendation_score" in rec
        assert "factors" in rec
        
        # Factors structure
        factors = rec["factors"]
        assert "underserved" in factors
        assert "income" in factors
        assert "low_competition" in factors
        assert "affordable_setup" in factors
        assert "growth" in factors
        assert "premium_gap" in factors

    def test_recommendations_sorted_by_score(self):
        """Results should be sorted by recommendation_score descending"""
        response = requests.get(f"{BASE_URL}/api/analytics/recommendations")
        data = response.json()
        scores = [r["recommendation_score"] for r in data]
        assert scores == sorted(scores, reverse=True), "Should be sorted by score descending"

    def test_top_recommendation_is_medavakkam(self):
        """Per requirement, top area should be Medavakkam with score ~6.8"""
        response = requests.get(f"{BASE_URL}/api/analytics/recommendations")
        data = response.json()
        top = data[0]
        assert top["area"] == "Medavakkam", f"Top area should be Medavakkam, got {top['area']}"
        assert 6.5 <= top["recommendation_score"] <= 7.0, f"Score should be ~6.8, got {top['recommendation_score']}"

    def test_recommendations_have_valid_coordinates(self):
        """All recommendations should have valid Chennai coordinates"""
        response = requests.get(f"{BASE_URL}/api/analytics/recommendations")
        data = response.json()
        for rec in data:
            assert 12.5 <= rec["lat"] <= 13.5, f"Invalid latitude for {rec['area']}: {rec['lat']}"
            assert 79.5 <= rec["lng"] <= 80.5, f"Invalid longitude for {rec['area']}: {rec['lng']}"


class TestAnalyticsRankings:
    """Tests for /api/analytics/rankings endpoint"""

    def test_rankings_returns_list(self):
        """Verify rankings endpoint returns a list of schools"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0

    def test_rankings_count_is_300(self):
        """Should return 300 schools (all schools)"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 300, f"Expected 300 schools, got {len(data)}"

    def test_rankings_structure(self):
        """Each ranked school should have required fields"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        data = response.json()
        school = data[0]
        
        # Required fields
        assert "id" in school
        assert "name" in school
        assert "area" in school
        assert "board" in school
        assert "zone" in school
        assert "fee_tier" in school
        assert "composite_score" in school
        assert "rank" in school
        assert "score_breakdown" in school
        
        # Score breakdown structure
        breakdown = school["score_breakdown"]
        assert "fee" in breakdown
        assert "strength" in breakdown
        assert "board" in breakdown
        assert "zone" in breakdown
        assert "tier" in breakdown
        assert "management" in breakdown
        assert "notable" in breakdown

    def test_rankings_sorted_by_composite_score(self):
        """Results should be sorted by composite_score descending"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        data = response.json()
        scores = [s["composite_score"] for s in data]
        assert scores == sorted(scores, reverse=True), "Should be sorted by score descending"

    def test_rankings_have_sequential_ranks(self):
        """Ranks should be sequential 1, 2, 3..."""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        data = response.json()
        ranks = [s["rank"] for s in data]
        expected = list(range(1, len(data) + 1))
        assert ranks == expected, "Ranks should be sequential"

    def test_top_ranked_school_is_aisc(self):
        """Per requirement, #1 school should be American International School Chennai with score ~83"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        data = response.json()
        top = data[0]
        assert "American International School Chennai" in top["name"], f"Top school should be AISC, got {top['name']}"
        assert 80 <= top["composite_score"] <= 90, f"Score should be ~83, got {top['composite_score']}"
        assert top["rank"] == 1

    def test_rankings_score_range(self):
        """All scores should be between 0 and 100"""
        response = requests.get(f"{BASE_URL}/api/analytics/rankings")
        data = response.json()
        for school in data:
            assert 0 <= school["composite_score"] <= 100, f"Invalid score for {school['name']}: {school['composite_score']}"


class TestAnalyticsCharts:
    """Tests for /api/analytics/charts endpoint"""

    def test_charts_returns_dict(self):
        """Verify charts endpoint returns a dictionary"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, dict)

    def test_charts_has_all_required_fields(self):
        """Charts response should have all required chart data"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        
        required_fields = [
            "board_distribution",
            "tier_distribution", 
            "zone_distribution",
            "fee_by_zone",
            "fee_by_board",
            "top_areas",
            "fee_histogram",
            "total_schools"
        ]
        
        for field in required_fields:
            assert field in data, f"Missing required field: {field}"

    def test_charts_total_schools_is_300(self):
        """Total schools count should be 300"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        assert data["total_schools"] == 300, f"Expected 300 schools, got {data['total_schools']}"

    def test_board_distribution_structure(self):
        """Board distribution should have name and value fields"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        bd = data["board_distribution"]
        
        assert len(bd) >= 5, "Should have multiple board types"
        for item in bd:
            assert "name" in item
            assert "value" in item
            assert isinstance(item["value"], int)

    def test_board_distribution_cbse_is_largest(self):
        """CBSE should have the most schools"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        bd = data["board_distribution"]
        
        # Find CBSE
        cbse = next((b for b in bd if b["name"] == "CBSE"), None)
        assert cbse is not None, "CBSE should be in board distribution"
        assert cbse["value"] > 200, f"CBSE should have 200+ schools, got {cbse['value']}"

    def test_tier_distribution_structure(self):
        """Tier distribution should have all 5 tiers"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        td = data["tier_distribution"]
        
        tier_names = [t["name"] for t in td]
        expected_tiers = ["Ultra Premium", "Premium", "Upper Mid", "Mid-Range", "Budget (Govt)"]
        for tier in expected_tiers:
            assert tier in tier_names, f"Missing tier: {tier}"

    def test_zone_distribution_structure(self):
        """Zone distribution should have all zones"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        zd = data["zone_distribution"]
        
        zone_names = [z["name"] for z in zd]
        assert len(zone_names) >= 5, "Should have 5+ zones"
        assert "Central" in zone_names, "Central zone should exist"

    def test_fee_by_zone_structure(self):
        """Fee by zone should have zone, avg_fee, and count"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        fbz = data["fee_by_zone"]
        
        for item in fbz:
            assert "zone" in item
            assert "avg_fee" in item
            assert "count" in item
            assert isinstance(item["avg_fee"], int)

    def test_fee_by_board_structure(self):
        """Fee by board should have board, avg_fee, and count"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        fbb = data["fee_by_board"]
        
        for item in fbb:
            assert "board" in item
            assert "avg_fee" in item
            assert "count" in item

    def test_fee_by_board_ib_is_highest(self):
        """IB board should have highest average fee"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        fbb = data["fee_by_board"]
        
        # First item should be highest (sorted)
        assert fbb[0]["board"] == "IB", f"IB should have highest avg fee, got {fbb[0]['board']}"
        assert fbb[0]["avg_fee"] >= 500000, f"IB avg fee should be 5L+, got {fbb[0]['avg_fee']}"

    def test_top_areas_structure(self):
        """Top areas should have 15 areas with area and count"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        ta = data["top_areas"]
        
        assert len(ta) == 15, f"Should have 15 top areas, got {len(ta)}"
        for item in ta:
            assert "area" in item
            assert "count" in item

    def test_fee_histogram_structure(self):
        """Fee histogram should have all ranges"""
        response = requests.get(f"{BASE_URL}/api/analytics/charts")
        data = response.json()
        fh = data["fee_histogram"]
        
        expected_ranges = ["< 50K", "50K-1L", "1L-2L", "2L-3L", "3L-5L", "> 5L"]
        histogram_ranges = [h["range"] for h in fh]
        
        for r in expected_ranges:
            assert r in histogram_ranges, f"Missing range: {r}"


class TestExistingEndpoints:
    """Verify existing endpoints still work after analytics addition"""

    def test_schools_endpoint(self):
        """GET /api/schools should still work"""
        response = requests.get(f"{BASE_URL}/api/schools")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 300

    def test_demographics_endpoint(self):
        """GET /api/demographics should still work"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 62

    def test_property_prices_endpoint(self):
        """GET /api/property-prices should still work"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 66

    def test_sites_endpoint(self):
        """GET /api/sites should still work"""
        response = requests.get(f"{BASE_URL}/api/sites")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 7

    def test_schools_meta_endpoint(self):
        """GET /api/schools/meta should still work"""
        response = requests.get(f"{BASE_URL}/api/schools/meta")
        assert response.status_code == 200
        data = response.json()
        assert "boards" in data
        assert "zones" in data
        assert "fee_tiers" in data

    def test_schools_stats_endpoint(self):
        """GET /api/schools/stats should still work"""
        response = requests.get(f"{BASE_URL}/api/schools/stats")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 300


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
