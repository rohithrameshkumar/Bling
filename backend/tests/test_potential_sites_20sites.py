"""
Test suite for verifying 20 potential sites from Chennai Pipeline Excel
Tests: GET endpoint returns 20 sites, all with valid coordinates
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Expected 20 sites from Chennai Pipeline Excel
EXPECTED_SITES = [
    "Padur", "Saidapet", "Moggapair", "Manapakkam", "Thaiyur",
    "Perungudi", "Avadi", "Pudupakkam", "Pudupakkam (2)", "Avadi Poonamallee High Road",
    "Vandalur-Kelambakkam Road", "Ambattur", "Vanagaram (S&P)", "Vanagaram (Main Road)",
    "Thiruvotriyur", "Redhills", "Unamancheri", "Chrompet", "Kovalam", "Sholavaram"
]


class TestPotentialSites20Sites:
    """Test 20 potential sites from Chennai Pipeline Excel"""
    
    def test_get_potential_sites_returns_20(self):
        """Verify GET /api/potential-sites returns exactly 20 sites"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        sites = response.json()
        assert len(sites) == 20, f"Expected 20 sites, got {len(sites)}"
        print(f"PASS: Retrieved {len(sites)} sites from API")
    
    def test_all_expected_sites_present(self):
        """Verify all 20 expected site names are present"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200
        
        sites = response.json()
        site_names = [s['location'] for s in sites]
        
        missing = []
        for expected in EXPECTED_SITES:
            if expected not in site_names:
                missing.append(expected)
        
        assert len(missing) == 0, f"Missing sites: {missing}"
        print(f"PASS: All 20 expected sites present")
    
    def test_all_sites_have_valid_coordinates(self):
        """Verify all sites have valid lat/lng in Chennai range"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200
        
        sites = response.json()
        invalid = []
        
        for site in sites:
            lat = site.get('lat')
            lng = site.get('lng')
            loc = site.get('location', 'Unknown')
            
            # Chennai lat range: ~12.5 to 13.5, lng range: ~79.5 to 80.6
            if not (lat and lng and 12.5 <= lat <= 13.5 and 79.5 <= lng <= 80.6):
                invalid.append(f"{loc}: ({lat}, {lng})")
        
        assert len(invalid) == 0, f"Sites with invalid coordinates: {invalid}"
        print(f"PASS: All {len(sites)} sites have valid Chennai coordinates")
    
    def test_sites_have_required_fields(self):
        """Verify each site has required fields: location, lat, lng, id"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200
        
        sites = response.json()
        
        for site in sites:
            assert 'id' in site, f"Missing 'id' in site: {site.get('location')}"
            assert 'location' in site, f"Missing 'location' in site ID {site.get('id')}"
            assert 'lat' in site, f"Missing 'lat' in site: {site.get('location')}"
            assert 'lng' in site, f"Missing 'lng' in site: {site.get('location')}"
        
        print(f"PASS: All {len(sites)} sites have required fields (id, location, lat, lng)")
    
    def test_specific_site_padur(self):
        """Verify Padur site has correct coordinates from Google Maps URL"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200
        
        sites = response.json()
        padur = next((s for s in sites if s['location'] == 'Padur'), None)
        
        assert padur is not None, "Padur site not found"
        # Expected: 12.796184, 80.226846 (from Google Maps URL)
        assert abs(padur['lat'] - 12.796184) < 0.01, f"Padur lat incorrect: {padur['lat']}"
        assert abs(padur['lng'] - 80.226846) < 0.01, f"Padur lng incorrect: {padur['lng']}"
        print(f"PASS: Padur site has correct coordinates ({padur['lat']}, {padur['lng']})")
    
    def test_specific_site_saidapet(self):
        """Verify Saidapet site has correct coordinates"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200
        
        sites = response.json()
        saidapet = next((s for s in sites if s['location'] == 'Saidapet'), None)
        
        assert saidapet is not None, "Saidapet site not found"
        assert abs(saidapet['lat'] - 13.019739) < 0.01, f"Saidapet lat incorrect: {saidapet['lat']}"
        assert abs(saidapet['lng'] - 80.226521) < 0.01, f"Saidapet lng incorrect: {saidapet['lng']}"
        print(f"PASS: Saidapet site has correct coordinates ({saidapet['lat']}, {saidapet['lng']})")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
