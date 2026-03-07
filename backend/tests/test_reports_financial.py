"""
Test suite for Reports API - Financial Analysis Section (Iteration 23)
Tests report generation with financial analysis using site financial data
"""

import pytest
import requests
import os
import json

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestReportsGenerate:
    """Test /api/reports/generate endpoint - Financial Analysis functionality"""
    
    def test_generate_report_with_site_id_returns_pdf(self):
        """POST /api/reports/generate with site_id=1 should return valid PDF with all sections"""
        response = requests.post(
            f"{BASE_URL}/api/reports/generate",
            json={
                "lat": 12.796184,
                "lng": 80.226846,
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
            }
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text[:500]}"
        assert response.headers.get('content-type') == 'application/pdf'
        # PDF should start with %PDF
        assert response.content[:5] == b'%PDF-', "Response is not a valid PDF"
        # PDF with financial section should be larger (has 4 financial tables)
        assert len(response.content) > 8000, f"PDF with financial analysis should be >8KB, got {len(response.content)} bytes"
    
    def test_generate_report_without_site_id_returns_pdf(self):
        """POST /api/reports/generate WITHOUT site_id should return valid PDF (financial section skipped if no site)"""
        response = requests.post(
            f"{BASE_URL}/api/reports/generate",
            json={
                "lat": 13.0,  # Different location - no nearby pipeline site
                "lng": 80.3,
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
            }
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.headers.get('content-type') == 'application/pdf'
        assert response.content[:5] == b'%PDF-', "Response is not a valid PDF"
    
    def test_generate_report_with_partial_sections(self):
        """POST /api/reports/generate with only some sections enabled should not crash"""
        response = requests.post(
            f"{BASE_URL}/api/reports/generate",
            json={
                "lat": 12.796184,
                "lng": 80.226846,
                "radius_km": 5.0,
                "site_id": 1,
                "sections": {
                    "executive_summary": False,
                    "key_metrics": True,
                    "competition_analysis": False,
                    "property_prices": False,
                    "demographics": False,
                    "financial_analysis": True,  # Only financial and key_metrics
                    "school_list": False
                }
            }
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.headers.get('content-type') == 'application/pdf'
        assert response.content[:5] == b'%PDF-', "Response is not a valid PDF"
    
    def test_generate_report_only_executive_summary(self):
        """Test with only executive_summary enabled"""
        response = requests.post(
            f"{BASE_URL}/api/reports/generate",
            json={
                "lat": 12.796184,
                "lng": 80.226846,
                "radius_km": 5.0,
                "sections": {
                    "executive_summary": True,
                    "key_metrics": False,
                    "competition_analysis": False,
                    "property_prices": False,
                    "demographics": False,
                    "financial_analysis": False,
                    "school_list": False
                }
            }
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        assert response.content[:5] == b'%PDF-'
    
    def test_generate_report_only_school_list(self):
        """Test with only school_list enabled"""
        response = requests.post(
            f"{BASE_URL}/api/reports/generate",
            json={
                "lat": 12.796184,
                "lng": 80.226846,
                "radius_km": 5.0,
                "sections": {
                    "executive_summary": False,
                    "key_metrics": False,
                    "competition_analysis": False,
                    "property_prices": False,
                    "demographics": False,
                    "financial_analysis": False,
                    "school_list": True
                }
            }
        )
        assert response.status_code == 200
        assert response.content[:5] == b'%PDF-'


class TestPotentialSitesFinancialData:
    """Test that potential sites API returns sites with all financial fields"""
    
    def test_get_potential_sites_returns_financial_fields(self):
        """GET /api/potential-sites/ should return sites with all financial fields populated"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        assert response.status_code == 200
        
        sites = response.json()
        assert isinstance(sites, list)
        assert len(sites) >= 1, "Expected at least 1 potential site"
        
        # Check first site (Padur - site_id=1) has financial fields
        site1 = next((s for s in sites if s.get('id') == 1), None)
        assert site1 is not None, "Site with id=1 (Padur) not found"
        
        # Verify financial fields exist (flat on site object, NOT nested)
        financial_fields = [
            'rent_per_sqft', 'rent_escalation_pct', 'security_deposit_months',
            'total_bua_sqft', 'phase1_bua_sqft', 'phase2_bua_sqft',
            'interior_cost_per_sqft', 'hvac_cost_per_sqft', 'registration_cost_inr',
            'base_tuition_fee', 'fee_increment_yoy_pct', 'admission_fee',
            'target_enrollment_year1', 'student_teacher_ratio',
            'avg_teacher_salary', 'principal_salary', 'admin_staff_count', 'admin_salary'
        ]
        
        for field in financial_fields:
            assert field in site1, f"Financial field '{field}' missing from site"
            # For site 1 (Padur), these should be populated
            if site1.get('location') == 'Padur':
                assert site1[field] is not None, f"Field '{field}' is None for Padur site"
    
    def test_get_site_by_id_returns_financial_fields(self):
        """GET /api/potential-sites/1 should return site with financial fields"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/1")
        assert response.status_code == 200
        
        site = response.json()
        assert site.get('location') == 'Padur', f"Expected Padur, got {site.get('location')}"
        assert site.get('rent_per_sqft') == 40.0
        assert site.get('total_bua_sqft') == 160000.0
        assert site.get('phase1_bua_sqft') == 80000.0


class TestCalculateFeasibility:
    """Test POST /api/potential-sites/calculate-feasibility endpoint"""
    
    def test_calculate_feasibility_with_site_data(self):
        """POST /api/potential-sites/calculate-feasibility should work with site financial data"""
        response = requests.post(
            f"{BASE_URL}/api/potential-sites/calculate-feasibility",
            json={
                "location": "Test Site",
                "lat": 12.9,
                "lng": 80.2,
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
        )
        assert response.status_code == 200
        
        result = response.json()
        assert 'initial_investment' in result
        assert 'payback_years' in result
        assert 'irr' in result
        assert 'year5_ebitda' in result
        assert 'year5_revenue' in result
        assert 'is_viable' in result
        assert 'yearly_projections' in result
        
        # Validate projection structure
        projections = result['yearly_projections']
        assert len(projections) == 10, "Should have 10 year projections"
        
        for proj in projections:
            assert 'year' in proj
            assert 'revenue' in proj
            assert 'costs' in proj
            assert 'ebitda' in proj
            assert 'cumulative_cashflow' in proj
    
    def test_calculate_feasibility_with_minimal_data(self):
        """Test feasibility calculation with minimal required fields"""
        response = requests.post(
            f"{BASE_URL}/api/potential-sites/calculate-feasibility",
            json={
                "location": "Minimal Site",
                "lat": 12.9,
                "lng": 80.2,
                "total_bua_sqft": 60000,
                "rent_per_sqft": 50
            }
        )
        assert response.status_code == 200
        
        result = response.json()
        assert 'yearly_projections' in result
        assert len(result['yearly_projections']) == 10


class TestSectionToggleCombinations:
    """Test all section toggle combinations to ensure no crashes"""
    
    def test_all_sections_off(self):
        """Report with all sections disabled should still generate"""
        response = requests.post(
            f"{BASE_URL}/api/reports/generate",
            json={
                "lat": 12.9,
                "lng": 80.2,
                "radius_km": 5.0,
                "sections": {
                    "executive_summary": False,
                    "key_metrics": False,
                    "competition_analysis": False,
                    "property_prices": False,
                    "demographics": False,
                    "financial_analysis": False,
                    "school_list": False
                }
            }
        )
        assert response.status_code == 200
        assert response.content[:5] == b'%PDF-'
    
    def test_only_financial_analysis(self):
        """Report with only financial_analysis enabled should work"""
        response = requests.post(
            f"{BASE_URL}/api/reports/generate",
            json={
                "lat": 12.796184,
                "lng": 80.226846,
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
            }
        )
        assert response.status_code == 200
        assert response.content[:5] == b'%PDF-'
    
    def test_financial_without_site_gracefully_skipped(self):
        """Financial analysis with no site_id should be gracefully skipped"""
        response = requests.post(
            f"{BASE_URL}/api/reports/generate",
            json={
                "lat": 13.5,  # Location with no nearby sites
                "lng": 80.5,
                "radius_km": 0.1,  # Very small radius
                "sections": {
                    "executive_summary": True,
                    "key_metrics": True,
                    "competition_analysis": True,
                    "property_prices": True,
                    "demographics": True,
                    "financial_analysis": True,  # Enabled but no site data
                    "school_list": True
                }
            }
        )
        assert response.status_code == 200
        assert response.content[:5] == b'%PDF-'
