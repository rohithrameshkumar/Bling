"""
Backend tests for Potential Sites feature - CRUD operations and feasibility calculation
Tests for: GET, POST, PUT, DELETE /api/potential-sites and POST /api/potential-sites/calculate-feasibility
"""
import pytest
import requests
import os

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")


class TestPotentialSitesAPI:
    """Tests for potential sites CRUD operations"""

    def test_get_potential_sites_list(self):
        """GET /api/potential-sites - should return list of sites"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"✓ GET /api/potential-sites returned {len(data)} sites")
        
        # Verify structure of existing sites (IDs 2, 3, 4 should exist from seed data)
        if len(data) > 0:
            site = data[0]
            assert "id" in site, "Site should have an id"
            assert "location" in site, "Site should have a location"
            assert "lat" in site, "Site should have lat"
            assert "lng" in site, "Site should have lng"
            print(f"✓ Site structure verified: id={site.get('id')}, location={site.get('location')}")

    def test_create_potential_site_basic(self):
        """POST /api/potential-sites - should create a new site with basic fields"""
        site_data = {
            "location": "TEST_Sholinganallur",
            "area": "South Chennai",
            "lat": 12.9012,
            "lng": 80.2275,
            "model": "BTS",
            "project_status": "Ongoing-Leads-WIP",
            "priority": "High"
        }
        
        response = requests.post(f"{BASE_URL}/api/potential-sites", json=site_data)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "id" in data, "Response should contain id"
        assert data.get("message") == "Site created successfully"
        
        created_id = data["id"]
        print(f"✓ POST /api/potential-sites created site with id={created_id}")
        
        # Verify via GET
        get_response = requests.get(f"{BASE_URL}/api/potential-sites/{created_id}")
        assert get_response.status_code == 200, f"GET created site failed: {get_response.text}"
        
        fetched = get_response.json()
        assert fetched["location"] == site_data["location"]
        assert fetched["lat"] == site_data["lat"]
        assert fetched["lng"] == site_data["lng"]
        assert fetched["priority"] == "High"
        print(f"✓ GET /api/potential-sites/{created_id} verified created site data")
        
        return created_id

    def test_create_potential_site_with_financial_data(self):
        """POST /api/potential-sites - should create site with financial fields and auto-calculate feasibility"""
        site_data = {
            "location": "TEST_ECR_Coast",
            "area": "East Coast",
            "lat": 12.8765,
            "lng": 80.2567,
            "model": "BTS",
            "project_status": "LOI Stage",
            "priority": "High",
            # Financial inputs
            "rent_per_sqft": 50,
            "total_bua_sqft": 70000,
            "phase1_bua_sqft": 45000,
            "interior_cost_per_sqft": 1250,
            "hvac_cost_per_sqft": 375,
            # Revenue assumptions
            "base_tuition_fee": 150000,
            "target_enrollment_year1": 350
        }
        
        response = requests.post(f"{BASE_URL}/api/potential-sites", json=site_data)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        created_id = data["id"]
        print(f"✓ POST created site with financial data, id={created_id}")
        
        # Verify feasibility was calculated
        get_response = requests.get(f"{BASE_URL}/api/potential-sites/{created_id}")
        assert get_response.status_code == 200
        
        fetched = get_response.json()
        assert "feasibility" in fetched, "Site with financial data should have feasibility calculated"
        
        feasibility = fetched["feasibility"]
        assert "payback_years" in feasibility, "Feasibility should have payback_years"
        assert "irr" in feasibility, "Feasibility should have irr"
        assert "initial_investment" in feasibility, "Feasibility should have initial_investment"
        assert "is_viable" in feasibility, "Feasibility should have is_viable"
        
        print(f"✓ Auto-calculated feasibility: payback={feasibility.get('payback_years')}yr, viable={feasibility.get('is_viable')}")
        
        return created_id

    def test_update_potential_site(self):
        """PUT /api/potential-sites/{id} - should update an existing site"""
        # First create a site
        create_data = {
            "location": "TEST_Update_Site",
            "lat": 13.0100,
            "lng": 80.2100,
            "priority": "Low",
            "area": "Test Area"
        }
        
        create_response = requests.post(f"{BASE_URL}/api/potential-sites", json=create_data)
        assert create_response.status_code == 200
        site_id = create_response.json()["id"]
        print(f"✓ Created site id={site_id} for update test")
        
        # Update the site
        update_data = {
            "location": "TEST_Update_Site_Modified",
            "lat": 13.0100,
            "lng": 80.2100,
            "priority": "High",
            "area": "Updated Area",
            "current_status": "Site visit done",
            "comments": "Good location for school",
            "rent_per_sqft": 55,
            "total_bua_sqft": 60000
        }
        
        update_response = requests.put(f"{BASE_URL}/api/potential-sites/{site_id}", json=update_data)
        assert update_response.status_code == 200, f"PUT failed: {update_response.text}"
        assert update_response.json().get("message") == "Site updated successfully"
        print(f"✓ PUT /api/potential-sites/{site_id} update successful")
        
        # Verify via GET
        get_response = requests.get(f"{BASE_URL}/api/potential-sites/{site_id}")
        assert get_response.status_code == 200
        
        updated = get_response.json()
        assert updated["location"] == "TEST_Update_Site_Modified"
        assert updated["priority"] == "High"
        assert updated["current_status"] == "Site visit done"
        assert "feasibility" in updated, "Updated site with financial data should have feasibility"
        print(f"✓ Verified updated site data via GET")
        
        return site_id

    def test_delete_potential_site(self):
        """DELETE /api/potential-sites/{id} - should delete a site"""
        # First create a site to delete
        create_data = {
            "location": "TEST_Delete_Me",
            "lat": 13.0500,
            "lng": 80.2500,
            "priority": "Medium"
        }
        
        create_response = requests.post(f"{BASE_URL}/api/potential-sites", json=create_data)
        assert create_response.status_code == 200
        site_id = create_response.json()["id"]
        print(f"✓ Created site id={site_id} for delete test")
        
        # Delete the site
        delete_response = requests.delete(f"{BASE_URL}/api/potential-sites/{site_id}")
        assert delete_response.status_code == 200, f"DELETE failed: {delete_response.text}"
        assert delete_response.json().get("message") == "Site deleted successfully"
        print(f"✓ DELETE /api/potential-sites/{site_id} successful")
        
        # Verify via GET returns 404
        get_response = requests.get(f"{BASE_URL}/api/potential-sites/{site_id}")
        assert get_response.status_code == 404, f"Expected 404 for deleted site, got {get_response.status_code}"
        print(f"✓ Confirmed deleted site returns 404")

    def test_delete_nonexistent_site(self):
        """DELETE /api/potential-sites/{id} - should return 404 for nonexistent site"""
        response = requests.delete(f"{BASE_URL}/api/potential-sites/99999")
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ DELETE nonexistent site returns 404 as expected")


class TestFeasibilityCalculation:
    """Tests for feasibility calculation endpoint"""

    def test_calculate_feasibility_without_saving(self):
        """POST /api/potential-sites/calculate-feasibility - should return analysis without saving"""
        site_data = {
            "location": "TEST_Feasibility_Only",
            "lat": 12.9500,
            "lng": 80.1500,
            # Financial inputs
            "rent_per_sqft": 45,
            "total_bua_sqft": 60000,
            "phase1_bua_sqft": 40000,
            "interior_cost_per_sqft": 1250,
            "hvac_cost_per_sqft": 375,
            "security_deposit_months": 6,
            "registration_cost_inr": 10000000,
            # Revenue assumptions
            "base_tuition_fee": 120000,
            "fee_increment_yoy_pct": 8,
            "admission_fee": 50000,
            "target_enrollment_year1": 300,
            # Cost assumptions
            "avg_teacher_salary": 600000,
            "principal_salary": 1200000
        }
        
        response = requests.post(f"{BASE_URL}/api/potential-sites/calculate-feasibility", json=site_data)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Verify all expected fields in response
        assert "initial_investment" in data, "Should have initial_investment"
        assert "payback_years" in data, "Should have payback_years"
        assert "irr" in data, "Should have irr"
        assert "year5_ebitda" in data, "Should have year5_ebitda"
        assert "year5_revenue" in data, "Should have year5_revenue"
        assert "is_viable" in data, "Should have is_viable"
        assert "yearly_projections" in data, "Should have yearly_projections"
        
        # Validate the calculations make sense
        assert data["initial_investment"] > 0, "Initial investment should be positive"
        assert len(data["yearly_projections"]) == 10, "Should have 10-year projections"
        
        print(f"✓ Feasibility calculation returned:")
        print(f"  - Initial Investment: ₹{data['initial_investment']:,.0f}")
        print(f"  - Payback Years: {data['payback_years']}")
        print(f"  - IRR: {data['irr']}")
        print(f"  - Year 5 EBITDA: ₹{data['year5_ebitda']:,.0f}")
        print(f"  - Is Viable: {data['is_viable']}")
        
        # Verify this did NOT create a new site
        list_response = requests.get(f"{BASE_URL}/api/potential-sites")
        sites = list_response.json()
        test_sites = [s for s in sites if s.get("location") == "TEST_Feasibility_Only"]
        assert len(test_sites) == 0, "Calculate feasibility should NOT save the site"
        print("✓ Confirmed site was NOT saved to database")

    def test_feasibility_yearly_projections_structure(self):
        """Verify yearly projection structure is correct"""
        site_data = {
            "location": "TEST_Projection_Check",
            "lat": 13.0,
            "lng": 80.2,
            "rent_per_sqft": 50,
            "total_bua_sqft": 80000
        }
        
        response = requests.post(f"{BASE_URL}/api/potential-sites/calculate-feasibility", json=site_data)
        assert response.status_code == 200
        
        projections = response.json()["yearly_projections"]
        
        # Check each year has required fields
        for year_data in projections:
            assert "year" in year_data
            assert "enrollment" in year_data
            assert "revenue" in year_data
            assert "costs" in year_data
            assert "ebitda" in year_data
            assert "ebitda_margin" in year_data
            assert "cumulative_cashflow" in year_data
        
        # Verify year sequence
        years = [p["year"] for p in projections]
        assert years == list(range(1, 11)), "Should have years 1-10"
        
        print("✓ Yearly projections structure validated (10 years with all required fields)")


class TestPotentialSitesEdgeCases:
    """Edge case tests for potential sites"""

    def test_get_nonexistent_site(self):
        """GET /api/potential-sites/{id} - should return 404 for nonexistent site"""
        response = requests.get(f"{BASE_URL}/api/potential-sites/99999")
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ GET nonexistent site returns 404")

    def test_create_site_with_minimal_fields(self):
        """POST /api/potential-sites - should work with only required fields"""
        # According to the schema, location, lat, lng are required (lat and lng are required floats)
        site_data = {
            "location": "TEST_Minimal_Site",
            "lat": 13.1000,
            "lng": 80.3000
        }
        
        response = requests.post(f"{BASE_URL}/api/potential-sites", json=site_data)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        site_id = response.json()["id"]
        print(f"✓ Created minimal site id={site_id} with only required fields")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/potential-sites/{site_id}")


class TestCleanupTestData:
    """Cleanup any TEST_ prefixed sites created during testing"""

    def test_cleanup_test_sites(self):
        """Cleanup all TEST_ prefixed sites"""
        response = requests.get(f"{BASE_URL}/api/potential-sites")
        if response.status_code == 200:
            sites = response.json()
            test_sites = [s for s in sites if str(s.get("location", "")).startswith("TEST_")]
            
            for site in test_sites:
                delete_response = requests.delete(f"{BASE_URL}/api/potential-sites/{site['id']}")
                if delete_response.status_code == 200:
                    print(f"  Cleaned up test site: {site['location']} (id={site['id']})")
            
            print(f"✓ Cleaned up {len(test_sites)} test sites")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
