"""
Test property prices endpoint - curated static dataset for Chennai areas
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestPropertyPrices:
    """Test /api/property-prices endpoint"""
    
    def test_property_prices_endpoint_returns_200(self):
        """Property prices endpoint should return 200"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        assert response.status_code == 200
    
    def test_property_prices_returns_66_areas(self):
        """Property prices should return exactly 66 areas"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        data = response.json()
        assert len(data) == 66, f"Expected 66 areas, got {len(data)}"
    
    def test_property_prices_has_required_fields(self):
        """Each area should have required price fields"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        data = response.json()
        
        required_fields = [
            'area', 'lat', 'lng', 'zone',
            'residential_sqft', 'commercial_rent_sqft', 'land_sqft',
            'trend', 'yoy_pct', 'micro_market'
        ]
        
        for area in data:
            for field in required_fields:
                assert field in area, f"Missing field '{field}' in area {area.get('area', 'unknown')}"
    
    def test_property_prices_valid_coordinates(self):
        """Coordinates should be within Chennai area"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        data = response.json()
        
        for area in data:
            lat = area['lat']
            lng = area['lng']
            # Chennai metro bounds: lat 12.6-13.4, lng 79.8-80.5
            assert 12.6 <= lat <= 13.4, f"Invalid lat {lat} for {area['area']}"
            assert 79.8 <= lng <= 80.5, f"Invalid lng {lng} for {area['area']}"
    
    def test_property_prices_realistic_values(self):
        """Property price values should be realistic"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        data = response.json()
        
        for area in data:
            # Residential: INR 3,000-50,000/sqft
            res = area['residential_sqft']
            assert 3000 <= res <= 50000, f"Unrealistic residential price {res} for {area['area']}"
            
            # Commercial rent: INR 15-200/sqft/month
            comm = area['commercial_rent_sqft']
            assert 15 <= comm <= 200, f"Unrealistic commercial rent {comm} for {area['area']}"
            
            # Land: INR 1,000-80,000/sqft
            land = area['land_sqft']
            assert 1000 <= land <= 80000, f"Unrealistic land price {land} for {area['area']}"
            
            # YoY growth: -5% to 30%
            yoy = area['yoy_pct']
            assert -5 <= yoy <= 30, f"Unrealistic YoY growth {yoy}% for {area['area']}"
    
    def test_property_prices_micro_markets(self):
        """Should have variety of micro markets"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        data = response.json()
        
        micro_markets = set(area['micro_market'] for area in data)
        # Should have at least 3 different micro market categories
        assert len(micro_markets) >= 3, f"Expected at least 3 micro markets, got {micro_markets}"
    
    def test_property_prices_zones(self):
        """Should cover multiple Chennai zones"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        data = response.json()
        
        zones = set(area['zone'] for area in data)
        # Should have at least 4 different zones
        assert len(zones) >= 4, f"Expected at least 4 zones, got {zones}"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
