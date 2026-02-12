"""
Test suite for 3 new features:
1. Certificate Generation (frontend only - no backend API)
2. Login Logs in Admin Panel
3. Bonus Button Settings
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://typingzone-1.preview.emergentagent.com')

class TestAuthEndpoints:
    """Test authentication endpoints including logout and heartbeat"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test fixtures"""
        self.admin_creds = {"login_id": "admink", "password": "kadmin"}
        self.user_creds = {"login_id": "900726", "password": "kd@123"}
    
    def get_token(self, creds):
        """Helper to get auth token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=creds)
        if response.status_code == 200:
            return response.json()["token"]
        return None
    
    def test_logout_success(self):
        """Test POST /api/auth/logout - successful logout"""
        token = self.get_token(self.admin_creds)
        assert token is not None, "Failed to get admin token"
        
        response = requests.post(
            f"{BASE_URL}/api/auth/logout",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        assert "message" in data
    
    def test_logout_unauthorized(self):
        """Test POST /api/auth/logout - unauthorized access"""
        response = requests.post(f"{BASE_URL}/api/auth/logout")
        assert response.status_code in [401, 403]
    
    def test_heartbeat_success(self):
        """Test POST /api/auth/heartbeat - successful heartbeat"""
        token = self.get_token(self.admin_creds)
        assert token is not None, "Failed to get admin token"
        
        response = requests.post(
            f"{BASE_URL}/api/auth/heartbeat",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
    
    def test_heartbeat_unauthorized(self):
        """Test POST /api/auth/heartbeat - unauthorized access"""
        response = requests.post(f"{BASE_URL}/api/auth/heartbeat")
        assert response.status_code in [401, 403]
    
    def test_user_heartbeat(self):
        """Test POST /api/auth/heartbeat - regular user can send heartbeat"""
        token = self.get_token(self.user_creds)
        assert token is not None, "Failed to get user token"
        
        response = requests.post(
            f"{BASE_URL}/api/auth/heartbeat",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200


class TestLoginLogs:
    """Test login logs admin endpoints"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test fixtures"""
        self.admin_creds = {"login_id": "admink", "password": "kadmin"}
        self.user_creds = {"login_id": "900726", "password": "kd@123"}
    
    def get_admin_token(self):
        """Helper to get admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=self.admin_creds)
        if response.status_code == 200:
            return response.json()["token"]
        return None
    
    def get_user_token(self):
        """Helper to get user token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=self.user_creds)
        if response.status_code == 200:
            return response.json()["token"]
        return None
    
    def test_get_login_logs_admin(self):
        """Test GET /api/admin/login-logs - admin can view logs"""
        token = self.get_admin_token()
        assert token is not None, "Failed to get admin token"
        
        response = requests.get(
            f"{BASE_URL}/api/admin/login-logs",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # Verify response structure
        assert "logs" in data
        assert "total" in data
        assert "page" in data
        assert "page_size" in data
        assert "total_pages" in data
        assert isinstance(data["logs"], list)
    
    def test_get_login_logs_unauthorized(self):
        """Test GET /api/admin/login-logs - unauthorized access blocked"""
        response = requests.get(f"{BASE_URL}/api/admin/login-logs")
        assert response.status_code in [401, 403]
    
    def test_get_login_logs_user_forbidden(self):
        """Test GET /api/admin/login-logs - regular user forbidden"""
        token = self.get_user_token()
        assert token is not None, "Failed to get user token"
        
        response = requests.get(
            f"{BASE_URL}/api/admin/login-logs",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 403
    
    def test_login_logs_search_filter(self):
        """Test GET /api/admin/login-logs - search filter works"""
        token = self.get_admin_token()
        assert token is not None, "Failed to get admin token"
        
        response = requests.get(
            f"{BASE_URL}/api/admin/login-logs?search=admin",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # All results should contain 'admin' in login_id or user_name
        for log in data["logs"]:
            assert "admin" in log["login_id"].lower() or "admin" in log["user_name"].lower()
    
    def test_login_logs_pagination(self):
        """Test GET /api/admin/login-logs - pagination works"""
        token = self.get_admin_token()
        assert token is not None, "Failed to get admin token"
        
        response = requests.get(
            f"{BASE_URL}/api/admin/login-logs?page=1&page_size=3",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert data["page"] == 1
        assert data["page_size"] == 3
        assert len(data["logs"]) <= 3
    
    def test_login_logs_export_admin(self):
        """Test GET /api/admin/login-logs/export - admin can export CSV"""
        token = self.get_admin_token()
        assert token is not None, "Failed to get admin token"
        
        response = requests.get(
            f"{BASE_URL}/api/admin/login-logs/export",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "csv_content" in data
        # Verify CSV header
        assert "Login ID,User Name,Login Time,Logout Time,Duration,Status" in data["csv_content"]
    
    def test_login_logs_export_unauthorized(self):
        """Test GET /api/admin/login-logs/export - unauthorized access blocked"""
        response = requests.get(f"{BASE_URL}/api/admin/login-logs/export")
        assert response.status_code in [401, 403]
    
    def test_login_logs_export_user_forbidden(self):
        """Test GET /api/admin/login-logs/export - regular user forbidden"""
        token = self.get_user_token()
        assert token is not None, "Failed to get user token"
        
        response = requests.get(
            f"{BASE_URL}/api/admin/login-logs/export",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 403
    
    def test_login_logs_structure(self):
        """Test login log entry structure"""
        token = self.get_admin_token()
        assert token is not None, "Failed to get admin token"
        
        response = requests.get(
            f"{BASE_URL}/api/admin/login-logs",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        if len(data["logs"]) > 0:
            log = data["logs"][0]
            # Verify log entry structure
            assert "id" in log
            assert "login_id" in log
            assert "user_name" in log
            assert "login_time" in log
            assert "logout_time" in log
            assert "duration" in log
            assert "status" in log


class TestBonusButton:
    """Test bonus button settings endpoints"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test fixtures"""
        self.admin_creds = {"login_id": "admink", "password": "kadmin"}
        self.user_creds = {"login_id": "900726", "password": "kd@123"}
    
    def get_admin_token(self):
        """Helper to get admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=self.admin_creds)
        if response.status_code == 200:
            return response.json()["token"]
        return None
    
    def get_user_token(self):
        """Helper to get user token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=self.user_creds)
        if response.status_code == 200:
            return response.json()["token"]
        return None
    
    def test_get_bonus_button_settings_admin(self):
        """Test GET /api/settings/bonus-button - admin can get settings"""
        token = self.get_admin_token()
        assert token is not None, "Failed to get admin token"
        
        response = requests.get(
            f"{BASE_URL}/api/settings/bonus-button",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # Verify response structure
        assert "enabled" in data
        assert "text" in data
        assert "url" in data
        assert isinstance(data["enabled"], bool)
    
    def test_get_bonus_button_settings_user(self):
        """Test GET /api/settings/bonus-button - regular user can get settings"""
        token = self.get_user_token()
        assert token is not None, "Failed to get user token"
        
        response = requests.get(
            f"{BASE_URL}/api/settings/bonus-button",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "enabled" in data
        assert "text" in data
        assert "url" in data
    
    def test_get_bonus_button_settings_unauthorized(self):
        """Test GET /api/settings/bonus-button - unauthorized access blocked"""
        response = requests.get(f"{BASE_URL}/api/settings/bonus-button")
        assert response.status_code in [401, 403]
    
    def test_update_bonus_button_settings_admin(self):
        """Test PUT /api/admin/settings/bonus-button - admin can update settings"""
        token = self.get_admin_token()
        assert token is not None, "Failed to get admin token"
        
        new_settings = {
            "enabled": True,
            "text": "TEST_Bonus Button Text",
            "url": "https://test-example.com"
        }
        
        response = requests.put(
            f"{BASE_URL}/api/admin/settings/bonus-button",
            json=new_settings,
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        
        # Verify settings were updated
        get_response = requests.get(
            f"{BASE_URL}/api/settings/bonus-button",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert get_response.status_code == 200
        updated_data = get_response.json()
        assert updated_data["text"] == "TEST_Bonus Button Text"
        assert updated_data["url"] == "https://test-example.com"
    
    def test_update_bonus_button_settings_user_forbidden(self):
        """Test PUT /api/admin/settings/bonus-button - regular user forbidden"""
        token = self.get_user_token()
        assert token is not None, "Failed to get user token"
        
        new_settings = {
            "enabled": False,
            "text": "Should Not Work",
            "url": "https://should-not-work.com"
        }
        
        response = requests.put(
            f"{BASE_URL}/api/admin/settings/bonus-button",
            json=new_settings,
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 403
    
    def test_update_bonus_button_settings_unauthorized(self):
        """Test PUT /api/admin/settings/bonus-button - unauthorized access blocked"""
        new_settings = {
            "enabled": False,
            "text": "Should Not Work",
            "url": "https://should-not-work.com"
        }
        
        response = requests.put(
            f"{BASE_URL}/api/admin/settings/bonus-button",
            json=new_settings
        )
        assert response.status_code in [401, 403]
    
    def test_toggle_bonus_button_enabled(self):
        """Test toggling bonus button enabled/disabled"""
        token = self.get_admin_token()
        assert token is not None, "Failed to get admin token"
        
        # Disable bonus button
        response = requests.put(
            f"{BASE_URL}/api/admin/settings/bonus-button",
            json={"enabled": False, "text": "Disabled", "url": "https://disabled.com"},
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        
        # Verify disabled
        get_response = requests.get(
            f"{BASE_URL}/api/settings/bonus-button",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert get_response.json()["enabled"] == False
        
        # Re-enable bonus button
        response = requests.put(
            f"{BASE_URL}/api/admin/settings/bonus-button",
            json={"enabled": True, "text": "🎁 Click Here for Bonus", "url": "https://www.google.com"},
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        
        # Verify enabled
        get_response = requests.get(
            f"{BASE_URL}/api/settings/bonus-button",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert get_response.json()["enabled"] == True


class TestLoginCreatesLog:
    """Test that login creates log entries"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test fixtures"""
        self.admin_creds = {"login_id": "admink", "password": "kadmin"}
    
    def test_login_creates_log_entry(self):
        """Test that logging in creates a new log entry"""
        # Get initial log count
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json=self.admin_creds)
        assert login_response.status_code == 200
        token = login_response.json()["token"]
        
        initial_logs = requests.get(
            f"{BASE_URL}/api/admin/login-logs",
            headers={"Authorization": f"Bearer {token}"}
        )
        initial_count = initial_logs.json()["total"]
        
        # Login again
        login_response2 = requests.post(f"{BASE_URL}/api/auth/login", json=self.admin_creds)
        assert login_response2.status_code == 200
        token2 = login_response2.json()["token"]
        
        # Check log count increased
        new_logs = requests.get(
            f"{BASE_URL}/api/admin/login-logs",
            headers={"Authorization": f"Bearer {token2}"}
        )
        new_count = new_logs.json()["total"]
        
        assert new_count > initial_count, "Login should create a new log entry"


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
