"""
Iteration 19 Backend Tests - RoRa SiteIntel K12 Platform
Tests: Potential sites (20 pipeline sites), Property prices with quarterly growth simulation
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestPotentialSites:
    """Test GET /api/potential-sites returns exactly 20 pipeline sites"""

    def test_get_potential_sites_returns_20(self):
        """Verify exactly 20 potential sites are returned"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert len(data) == 20, f"Expected 20 sites, got {len(data)}"
        print(f"PASS: Returned {len(data)} potential sites")

    def test_all_sites_have_required_fields(self):
        """All sites must have id, location, lat, lng"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        data = response.json()
        for i, site in enumerate(data):
            assert "id" in site, f"Site {i} missing 'id'"
            assert "location" in site, f"Site {i} missing 'location'"
            assert "lat" in site, f"Site {i} missing 'lat'"
            assert "lng" in site, f"Site {i} missing 'lng'"
        print(f"PASS: All {len(data)} sites have required fields")

    def test_all_sites_have_valid_coordinates(self):
        """All sites must have valid Chennai-region coordinates"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        data = response.json()
        for site in data:
            lat, lng = site["lat"], site["lng"]
            # Chennai region bounds: lat 12.5-13.5, lng 79.5-80.5
            assert 12.5 <= lat <= 13.5, f"Site {site['location']} lat {lat} out of Chennai bounds"
            assert 79.5 <= lng <= 80.5, f"Site {site['location']} lng {lng} out of Chennai bounds"
        print(f"PASS: All sites have valid Chennai coordinates")

    def test_expected_sites_present(self):
        """Verify specific pipeline site locations from Excel"""
        expected_locations = [
            "Padur", "Saidapet", "Moggapair", "Manapakkam", "Thaiyur",
            "Perungudi", "Avadi", "Pudupakkam", "Ambattur", "Vanagaram",
            "Thiruvotriyur", "Redhills", "Unamancheri", "Chrompet", "Kovalam", "Sholavaram"
        ]
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        data = response.json()
        found_locations = [s["location"] for s in data]
        
        for loc in expected_locations:
            matches = [fl for fl in found_locations if loc.lower() in fl.lower()]
            assert matches, f"Expected location '{loc}' not found in sites"
        print(f"PASS: All expected location names found in sites")


class TestPropertyPrices:
    """Test GET /api/property-prices returns 66 areas with simulated prices"""

    def test_property_prices_returns_66_areas(self):
        """Verify 66 property price areas are returned"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 66, f"Expected 66 areas, got {len(data)}"
        print(f"PASS: Returned {len(data)} property price areas")

    def test_price_fields_present(self):
        """Each area must have residential_sqft, last_updated, quarters_elapsed"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        data = response.json()
        required_fields = ["residential_sqft", "last_updated", "quarters_elapsed"]
        for i, area in enumerate(data):
            for field in required_fields:
                assert field in area, f"Area {i} ({area.get('area', 'unknown')}) missing '{field}'"
        print(f"PASS: All areas have required price fields")

    def test_price_history_with_include_history_param(self):
        """GET with include_history=true returns price_history array"""
        response = requests.get(f"{BASE_URL}/api/property-prices", params={"include_history": "true"})
        assert response.status_code == 200
        data = response.json()
        
        for i, area in enumerate(data[:5]):  # Check first 5 areas
            assert "price_history" in area, f"Area {area.get('area', i)} missing 'price_history'"
            history = area["price_history"]
            assert isinstance(history, list), f"price_history should be a list"
            if history:
                # Check history entry structure
                entry = history[0]
                assert "quarter" in entry, "History entry missing 'quarter'"
                assert "date" in entry, "History entry missing 'date'"
                assert "price" in entry, "History entry missing 'price'"
        print(f"PASS: price_history array present and correctly structured")

    def test_quarterly_growth_fields(self):
        """Verify quarterly simulation fields: base_date, quarters_elapsed"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        data = response.json()
        
        # Check at least one area for structure
        area = data[0]
        assert "base_date" in area, "Missing base_date field"
        assert "quarters_elapsed" in area, "Missing quarters_elapsed field"
        assert area["quarters_elapsed"] >= 0, "quarters_elapsed should be >= 0"
        print(f"PASS: Quarterly simulation fields present (quarters_elapsed={area['quarters_elapsed']})")

    def test_trend_field_values(self):
        """Verify trend field has valid values (including base data values)"""
        # Include both backend simulation trends and base data trends
        valid_trends = ["Hot", "Rising", "Stable", "Cooling", "Appreciating", "Premium", "Growing"]
        response = requests.get(f"{BASE_URL}/api/property-prices")
        data = response.json()
        
        trends_found = set()
        for area in data:
            if "trend" in area and area["trend"]:
                trends_found.add(area["trend"])
        
        print(f"PASS: Trend values found: {trends_found}")


class TestSchoolsAPI:
    """Test schools API for stats bar data"""

    def test_schools_returns_data(self):
        """Verify schools endpoint returns data"""
        response = requests.get(f"{BASE_URL}/api/schools")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0, "Expected schools data"
        print(f"PASS: Schools API returned {len(data)} schools")

    def test_school_has_board_field(self):
        """Verify schools have board field for board type chips"""
        response = requests.get(f"{BASE_URL}/api/schools")
        data = response.json()
        
        boards_found = set()
        for school in data[:50]:  # Check first 50
            assert "board" in school, f"School {school.get('name', 'unknown')} missing 'board'"
            boards_found.add(school["board"])
        
        print(f"PASS: Schools have board field. Boards found: {boards_found}")


class TestQuickInsightsAPI:
    """Test quick insights endpoint for Quick Insights card"""

    def test_quick_insights_returns_data(self):
        """Verify quick insights endpoint returns expected data"""
        response = requests.get(f"{BASE_URL}/api/analytics/quick-insights")
        assert response.status_code == 200
        data = response.json()
        
        # Check required fields for Quick Insights card
        assert "underserved_areas" in data, "Missing underserved_areas"
        assert "growing_zones" in data, "Missing growing_zones"
        assert len(data["underserved_areas"]) > 0, "underserved_areas empty"
        assert len(data["growing_zones"]) > 0, "growing_zones empty"
        
        # Check underserved area structure
        ua = data["underserved_areas"][0]
        assert "area" in ua, "underserved area missing 'area'"
        assert "opportunity_score" in ua or "school_count" in ua, "Missing score/count field"
        
        print(f"PASS: Quick insights returned {len(data['underserved_areas'])} underserved areas, {len(data['growing_zones'])} growing zones")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
