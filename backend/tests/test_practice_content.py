"""
Test Practice Content Manager APIs
Tests for admin-managed practice content feature
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestPracticeContentAPIs:
    """Test Practice Content Management APIs"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test fixtures"""
        self.admin_credentials = {"login_id": "admink", "password": "kadmin"}
        self.user_credentials = {"login_id": "900726", "password": "kd@123"}
        self.admin_token = None
        self.user_token = None
    
    def get_admin_token(self):
        """Get admin authentication token"""
        if not self.admin_token:
            response = requests.post(
                f"{BASE_URL}/api/auth/login",
                json=self.admin_credentials
            )
            assert response.status_code == 200, f"Admin login failed: {response.text}"
            self.admin_token = response.json()["token"]
        return self.admin_token
    
    def get_user_token(self):
        """Get user authentication token"""
        if not self.user_token:
            response = requests.post(
                f"{BASE_URL}/api/auth/login",
                json=self.user_credentials
            )
            assert response.status_code == 200, f"User login failed: {response.text}"
            self.user_token = response.json()["token"]
        return self.user_token
    
    def get_admin_headers(self):
        """Get headers with admin token"""
        return {"Authorization": f"Bearer {self.get_admin_token()}"}
    
    def get_user_headers(self):
        """Get headers with user token"""
        return {"Authorization": f"Bearer {self.get_user_token()}"}
    
    # ============ Admin Login Tests ============
    def test_admin_login_success(self):
        """Test admin can login successfully"""
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json=self.admin_credentials
        )
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert data["is_admin"] == True
        assert data["user_name"] == "Admin"
        print("SUCCESS: Admin login works correctly")
    
    def test_user_login_success(self):
        """Test user can login successfully"""
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json=self.user_credentials
        )
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert data["is_admin"] == False
        print("SUCCESS: User login works correctly")
    
    # ============ GET /api/admin/practice-content Tests ============
    def test_get_practice_content_admin(self):
        """Test admin can get all practice content"""
        response = requests.get(
            f"{BASE_URL}/api/admin/practice-content",
            headers=self.get_admin_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert "english" in data
        assert "hindi" in data
        print(f"SUCCESS: Admin can get practice content - English: {len(data['english'])} tests, Hindi: {len(data['hindi'])} tests")
    
    def test_get_practice_content_unauthorized(self):
        """Test unauthorized access to admin practice content is blocked"""
        response = requests.get(f"{BASE_URL}/api/admin/practice-content")
        assert response.status_code in [401, 403]
        print("SUCCESS: Unauthorized access to admin practice content blocked")
    
    def test_get_practice_content_user_forbidden(self):
        """Test regular user cannot access admin practice content"""
        response = requests.get(
            f"{BASE_URL}/api/admin/practice-content",
            headers=self.get_user_headers()
        )
        assert response.status_code == 403
        print("SUCCESS: Regular user cannot access admin practice content")
    
    # ============ PUT /api/admin/practice-content Tests ============
    def test_update_practice_content_english(self):
        """Test admin can update English practice content"""
        test_content = "TEST_custom test content for home row practice"
        response = requests.put(
            f"{BASE_URL}/api/admin/practice-content",
            json={
                "language": "english",
                "test_id": "home-row",
                "content": test_content
            },
            headers=self.get_admin_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        assert "updated" in data["message"]
        print("SUCCESS: Admin can update English practice content")
        
        # Verify content was saved
        get_response = requests.get(
            f"{BASE_URL}/api/admin/practice-content",
            headers=self.get_admin_headers()
        )
        assert get_response.status_code == 200
        content_data = get_response.json()
        assert content_data["english"]["home-row"] == test_content
        print("SUCCESS: Content was persisted correctly")
    
    def test_update_practice_content_hindi(self):
        """Test admin can update Hindi practice content"""
        test_content = "TEST_Hindi custom content"
        response = requests.put(
            f"{BASE_URL}/api/admin/practice-content",
            json={
                "language": "hindi",
                "test_id": "sentence-spacing",
                "content": test_content
            },
            headers=self.get_admin_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        print("SUCCESS: Admin can update Hindi practice content")
    
    def test_update_practice_content_invalid_language(self):
        """Test invalid language is rejected"""
        response = requests.put(
            f"{BASE_URL}/api/admin/practice-content",
            json={
                "language": "spanish",
                "test_id": "home-row",
                "content": "test"
            },
            headers=self.get_admin_headers()
        )
        assert response.status_code == 400
        print("SUCCESS: Invalid language rejected")
    
    def test_update_practice_content_invalid_test_id(self):
        """Test invalid test_id is rejected"""
        response = requests.put(
            f"{BASE_URL}/api/admin/practice-content",
            json={
                "language": "english",
                "test_id": "invalid-test",
                "content": "test"
            },
            headers=self.get_admin_headers()
        )
        assert response.status_code == 400
        print("SUCCESS: Invalid test_id rejected")
    
    def test_update_practice_content_user_forbidden(self):
        """Test regular user cannot update practice content"""
        response = requests.put(
            f"{BASE_URL}/api/admin/practice-content",
            json={
                "language": "english",
                "test_id": "home-row",
                "content": "test"
            },
            headers=self.get_user_headers()
        )
        assert response.status_code == 403
        print("SUCCESS: Regular user cannot update practice content")
    
    # ============ Reset Single Test Content Tests ============
    def test_reset_single_test_content(self):
        """Test admin can reset single test content to default"""
        # First set custom content
        requests.put(
            f"{BASE_URL}/api/admin/practice-content",
            json={
                "language": "english",
                "test_id": "top-row",
                "content": "TEST_temporary content"
            },
            headers=self.get_admin_headers()
        )
        
        # Reset to default (null content)
        response = requests.put(
            f"{BASE_URL}/api/admin/practice-content",
            json={
                "language": "english",
                "test_id": "top-row",
                "content": None
            },
            headers=self.get_admin_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        assert "reset to default" in data["message"]
        print("SUCCESS: Admin can reset single test content to default")
    
    # ============ POST /api/admin/practice-content/reset-all Tests ============
    def test_reset_all_practice_content(self):
        """Test admin can reset all practice content to defaults"""
        response = requests.post(
            f"{BASE_URL}/api/admin/practice-content/reset-all",
            json={},
            headers=self.get_admin_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        assert "reset to defaults" in data["message"]
        print("SUCCESS: Admin can reset all practice content to defaults")
        
        # Verify all content is reset
        get_response = requests.get(
            f"{BASE_URL}/api/admin/practice-content",
            headers=self.get_admin_headers()
        )
        assert get_response.status_code == 200
        content_data = get_response.json()
        # All values should be None after reset
        for test_id in content_data["english"]:
            assert content_data["english"][test_id] is None
        print("SUCCESS: All content verified as reset to defaults")
    
    def test_reset_all_user_forbidden(self):
        """Test regular user cannot reset all practice content"""
        response = requests.post(
            f"{BASE_URL}/api/admin/practice-content/reset-all",
            json={},
            headers=self.get_user_headers()
        )
        assert response.status_code == 403
        print("SUCCESS: Regular user cannot reset all practice content")
    
    # ============ GET /api/practice-content/{language}/{test_id} Tests ============
    def test_get_user_practice_content_default(self):
        """Test user can get practice content (default when no custom)"""
        # First reset all to ensure default state
        requests.post(
            f"{BASE_URL}/api/admin/practice-content/reset-all",
            json={},
            headers=self.get_admin_headers()
        )
        
        response = requests.get(
            f"{BASE_URL}/api/practice-content/english/home-row",
            headers=self.get_user_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert "content" in data
        assert "is_custom" in data
        assert data["is_custom"] == False
        assert data["content"] is None  # None means use default
        print("SUCCESS: User gets default content indicator when no custom content")
    
    def test_get_user_practice_content_custom(self):
        """Test user gets custom content when available"""
        # Set custom content
        custom_content = "TEST_custom content for user test"
        requests.put(
            f"{BASE_URL}/api/admin/practice-content",
            json={
                "language": "english",
                "test_id": "vertical-reach",
                "content": custom_content
            },
            headers=self.get_admin_headers()
        )
        
        # User fetches content
        response = requests.get(
            f"{BASE_URL}/api/practice-content/english/vertical-reach",
            headers=self.get_user_headers()
        )
        assert response.status_code == 200
        data = response.json()
        assert data["content"] == custom_content
        assert data["is_custom"] == True
        print("SUCCESS: User gets custom content when available")
    
    def test_get_user_practice_content_invalid_language(self):
        """Test invalid language returns error"""
        response = requests.get(
            f"{BASE_URL}/api/practice-content/spanish/home-row",
            headers=self.get_user_headers()
        )
        assert response.status_code == 400
        print("SUCCESS: Invalid language returns error for user endpoint")
    
    def test_get_user_practice_content_invalid_test(self):
        """Test invalid test_id returns error"""
        response = requests.get(
            f"{BASE_URL}/api/practice-content/english/invalid-test",
            headers=self.get_user_headers()
        )
        assert response.status_code == 400
        print("SUCCESS: Invalid test_id returns error for user endpoint")
    
    def test_get_user_practice_content_unauthorized(self):
        """Test unauthorized access to user practice content is blocked"""
        response = requests.get(f"{BASE_URL}/api/practice-content/english/home-row")
        assert response.status_code in [401, 403]
        print("SUCCESS: Unauthorized access to user practice content blocked")
    
    # ============ All Valid Test IDs Tests ============
    def test_all_valid_test_ids_english(self):
        """Test all valid test IDs work for English"""
        valid_tests = ["home-row", "sentence-spacing", "vertical-reach", "top-row", "bottom-row"]
        for test_id in valid_tests:
            response = requests.get(
                f"{BASE_URL}/api/practice-content/english/{test_id}",
                headers=self.get_user_headers()
            )
            assert response.status_code == 200, f"Failed for test_id: {test_id}"
        print(f"SUCCESS: All {len(valid_tests)} valid test IDs work for English")
    
    def test_all_valid_test_ids_hindi(self):
        """Test all valid test IDs work for Hindi"""
        valid_tests = ["home-row", "sentence-spacing", "vertical-reach", "top-row", "bottom-row"]
        for test_id in valid_tests:
            response = requests.get(
                f"{BASE_URL}/api/practice-content/hindi/{test_id}",
                headers=self.get_user_headers()
            )
            assert response.status_code == 200, f"Failed for test_id: {test_id}"
        print(f"SUCCESS: All {len(valid_tests)} valid test IDs work for Hindi")


class TestCleanup:
    """Cleanup test data after all tests"""
    
    def test_cleanup_reset_all_content(self):
        """Reset all content to defaults after tests"""
        admin_credentials = {"login_id": "admink", "password": "kadmin"}
        login_response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json=admin_credentials
        )
        if login_response.status_code == 200:
            token = login_response.json()["token"]
            requests.post(
                f"{BASE_URL}/api/admin/practice-content/reset-all",
                json={},
                headers={"Authorization": f"Bearer {token}"}
            )
            print("SUCCESS: Cleanup - All content reset to defaults")
