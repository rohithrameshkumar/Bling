"""
Iteration 24 - Full Suite Testing
Tests: PDF reports with/without site_id, potential sites API with financial fields,
Share feature, CSS modules split verification (via frontend), Report Builder sections
"""

import pytest
import requests
import os

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")

class TestPDFReportGeneration:
    """PDF Report generation with financial analysis"""
    
    def test_report_generate_with_site_id_returns_pdf(self):
        """POST /api/reports/generate with site_id=1 returns valid PDF"""
        response = requests.post(f"{BASE_URL}/api/reports/generate", json={
            "lat": 12.9116,
            "lng": 80.2282,
            "radius_km": 5.0,
            "site_id": 1,
            "sections": {
                "executive_summary": True,
                "key_metrics": True,
                "competition_analysis": True,
                "property_prices": True,
                "demographics": True,
                "financial_analysis": True,
                "school_list": True
            }
        })
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.headers.get("content-type") == "application/pdf"
        
        # PDF magic bytes
        content = response.content
        assert content[:4] == b"%PDF", "Response is not a valid PDF"
        assert len(content) > 5000, f"PDF too small ({len(content)} bytes), likely missing content"
        print(f"PASS: Report with site_id=1 returned valid PDF ({len(content)} bytes)")
    
    def test_report_generate_without_site_id_returns_pdf(self):
        """POST /api/reports/generate without site_id still returns valid PDF"""
        response = requests.post(f"{BASE_URL}/api/reports/generate", json={
            "lat": 12.9116,
            "lng": 80.2282,
            "radius_km": 5.0,
            "sections": {
                "executive_summary": True,
                "key_metrics": True,
                "competition_analysis": True,
                "property_prices": True,
                "demographics": True,
                "financial_analysis": True,
                "school_list": True
            }
        })
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.headers.get("content-type") == "application/pdf"
        content = response.content
        assert content[:4] == b"%PDF", "Response is not a valid PDF"
        print(f"PASS: Report without site_id returned valid PDF ({len(content)} bytes)")
    
    def test_report_generate_minimal_sections(self):
        """POST /api/reports/generate with only executive_summary"""
        response = requests.post(f"{BASE_URL}/api/reports/generate", json={
            "lat": 12.9116,
            "lng": 80.2282,
            "radius_km": 3.0,
            "sections": {
                "executive_summary": True,
                "key_metrics": False,
                "competition_analysis": False,
                "property_prices": False,
                "demographics": False,
                "financial_analysis": False,
                "school_list": False
            }
        })
        
        assert response.status_code == 200
        assert response.headers.get("content-type") == "application/pdf"
        print("PASS: Minimal sections report generated successfully")


class TestPotentialSitesAPI:
    """GET /api/potential-sites returns 20 sites with financial fields"""
    
    def test_potential_sites_returns_20_sites(self):
        """Verify we have 20 potential sites"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200
        
        sites = response.json()
        assert isinstance(sites, list), "Response should be a list"
        assert len(sites) == 20, f"Expected 20 sites, got {len(sites)}"
        print(f"PASS: Got {len(sites)} potential sites")
    
    def test_potential_sites_have_financial_fields(self):
        """Verify sites have rent_per_sqft, total_bua_sqft, base_tuition_fee"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200
        
        sites = response.json()
        required_fields = ["rent_per_sqft", "total_bua_sqft", "base_tuition_fee"]
        
        # Check first site has all fields
        site = sites[0]
        for field in required_fields:
            assert field in site, f"Missing required field: {field}"
            assert site[field] is not None, f"Field {field} should not be None"
        
        print(f"PASS: Site has financial fields: rent_per_sqft={site['rent_per_sqft']}, total_bua_sqft={site['total_bua_sqft']}, base_tuition_fee={site['base_tuition_fee']}")
    
    def test_potential_sites_have_location_data(self):
        """Verify sites have location name and coordinates"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200
        
        sites = response.json()
        site = sites[0]
        
        # Should have location/site_name
        has_name = "location" in site or "site_name" in site
        assert has_name, "Site should have 'location' or 'site_name' field"
        
        # Should have lat/lng
        has_lat = "lat" in site or "latitude" in site
        has_lng = "lng" in site or "longitude" in site
        assert has_lat, "Site should have 'lat' or 'latitude' field"
        assert has_lng, "Site should have 'lng' or 'longitude' field"
        
        print("PASS: Sites have location name and coordinates")


class TestSchoolsAPI:
    """Test school endpoints for basic functionality"""
    
    def test_schools_endpoint(self):
        """GET /api/schools returns schools"""
        response = requests.get(f"{BASE_URL}/api/schools")
        assert response.status_code == 200
        
        schools = response.json()
        assert isinstance(schools, list), "Response should be a list"
        assert len(schools) > 0, "Should have at least one school"
        print(f"PASS: Got {len(schools)} schools")
    
    def test_schools_meta(self):
        """GET /api/schools/meta returns filter options"""
        response = requests.get(f"{BASE_URL}/api/schools/meta")
        assert response.status_code == 200
        
        meta = response.json()
        assert "boards" in meta, "Meta should have 'boards'"
        assert "zones" in meta, "Meta should have 'zones'"
        assert "fee_tiers" in meta, "Meta should have 'fee_tiers'"
        print(f"PASS: Meta has boards={meta['boards']}")


class TestHealthEndpoints:
    """Test health check endpoints"""
    
    def test_health_endpoint(self):
        """GET /api/health returns 200"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data.get("status") == "healthy"
        print("PASS: Health endpoint OK")
    
    def test_demographics_endpoint(self):
        """GET /api/demographics returns data"""
        response = requests.get(f"{BASE_URL}/api/demographics")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0, "Should have demographic data"
        print(f"PASS: Got {len(data)} demographic areas")
    
    def test_property_prices_endpoint(self):
        """GET /api/property-prices returns data"""
        response = requests.get(f"{BASE_URL}/api/property-prices")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"PASS: Got {len(data)} property price areas")


class TestFeasibilityCalculation:
    """Test feasibility calculation endpoint"""
    
    def test_calculate_feasibility(self):
        """POST /api/potential-sites/calculate-feasibility returns projections"""
        payload = {
            "location": "Test Site",
            "lat": 12.9116,
            "lng": 80.2282,
            "land_area_acres": 3.0,
            "rent_per_sqft": 40,
            "rent_escalation_pct": 12,
            "security_deposit_months": 6,
            "total_bua_sqft": 160000,
            "phase1_bua_sqft": 80000,
            "phase2_bua_sqft": 80000,
            "interior_cost_per_sqft": 1250,
            "hvac_cost_per_sqft": 375,
            "registration_cost_inr": 10000000,
            "base_tuition_fee": 120000,
            "fee_increment_yoy_pct": 8,
            "admission_fee": 50000,
            "target_enrollment_year1": 300,
            "student_teacher_ratio": 20,
            "avg_teacher_salary": 600000,
            "principal_salary": 1200000,
            "admin_staff_count": 8,
            "admin_salary": 360000
        }
        
        response = requests.post(f"{BASE_URL}/api/potential-sites/calculate-feasibility", json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert "initial_investment" in data, "Should have initial_investment"
        assert "payback_years" in data, "Should have payback_years"
        assert "irr" in data, "Should have irr"
        assert "yearly_projections" in data, "Should have yearly_projections"
        
        # Should have 10 years of projections
        projections = data["yearly_projections"]
        assert len(projections) == 10, f"Expected 10 yearly projections, got {len(projections)}"
        
        print(f"PASS: Feasibility calculation returned IRR={data['irr']:.2%}, Payback={data['payback_years']:.1f} years")


class TestReportBuilderSections:
    """Verify report builder can toggle all 7 sections"""
    
    def test_report_with_all_sections_enabled(self):
        """Report with all 7 sections enabled"""
        response = requests.post(f"{BASE_URL}/api/reports/generate", json={
            "lat": 12.9116,
            "lng": 80.2282,
            "radius_km": 5.0,
            "site_id": 1,
            "sections": {
                "executive_summary": True,
                "key_metrics": True,
                "competition_analysis": True,
                "property_prices": True,
                "demographics": True,
                "financial_analysis": True,
                "school_list": True
            }
        })
        
        assert response.status_code == 200
        content = response.content
        assert content[:4] == b"%PDF"
        # Larger report with all sections
        assert len(content) > 10000, f"Full report should be >10KB, got {len(content)} bytes"
        print(f"PASS: All sections enabled - PDF {len(content)} bytes")
    
    def test_report_with_only_financial_analysis(self):
        """Report with only financial_analysis section"""
        response = requests.post(f"{BASE_URL}/api/reports/generate", json={
            "lat": 12.9116,
            "lng": 80.2282,
            "radius_km": 5.0,
            "site_id": 1,
            "sections": {
                "executive_summary": False,
                "key_metrics": False,
                "competition_analysis": False,
                "property_prices": False,
                "demographics": False,
                "financial_analysis": True,
                "school_list": False
            }
        })
        
        assert response.status_code == 200
        content = response.content
        assert content[:4] == b"%PDF"
        print(f"PASS: Financial analysis only - PDF {len(content)} bytes")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
