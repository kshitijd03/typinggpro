import requests
import sys
from datetime import datetime
import json

class TypingTestAPITester:
    def __init__(self, base_url="https://typingzone-1.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, use_admin=False):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
            
        if use_admin and self.admin_token:
            test_headers['Authorization'] = f'Bearer {self.admin_token}'
        elif self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        print(f"   Method: {method}")
        if data:
            print(f"   Data: {json.dumps(data, indent=2)}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            print(f"   Response Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error Response: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Error Response: {response.text}")
                self.failed_tests.append({
                    'test': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'endpoint': endpoint
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'test': name,
                'error': str(e),
                'endpoint': endpoint
            })
            return False, {}

    def test_user_login(self, login_id, password):
        """Test user login"""
        success, response = self.run_test(
            f"User Login ({login_id})",
            "POST",
            "auth/login",
            200,
            data={"login_id": login_id, "password": password}
        )
        if success and 'token' in response:
            self.token = response['token']
            print(f"   User Token: {self.token[:50]}...")
            return True, response
        return False, {}

    def test_admin_login(self, login_id, password):
        """Test admin login"""
        success, response = self.run_test(
            f"Admin Login ({login_id})",
            "POST",
            "auth/login",
            200,
            data={"login_id": login_id, "password": password}
        )
        if success and 'token' in response:
            self.admin_token = response['token']
            print(f"   Admin Token: {self.admin_token[:50]}...")
            return True, response
        return False, {}

    def test_invalid_login(self):
        """Test login with invalid credentials"""
        return self.run_test(
            "Invalid Login",
            "POST",
            "auth/login",
            401,
            data={"login_id": "invalid", "password": "invalid"}
        )

    def test_token_verification(self):
        """Test token verification"""
        return self.run_test(
            "Token Verification",
            "GET",
            "auth/verify",
            200
        )

    def test_get_words(self):
        """Test getting words for typing test"""
        success, response = self.run_test(
            "Get Words",
            "GET",
            "words",
            200
        )
        if success and 'words' in response:
            words = response['words']
            print(f"   Words count: {len(words)}")
            print(f"   First 10 words: {words[:10]}")
            return True, response
        return False, {}

    def test_submit_test_result(self):
        """Test submitting typing test result"""
        return self.run_test(
            "Submit Test Result",
            "POST",
            "test/submit",
            200,
            data={
                "wpm": 45.5,
                "accuracy": 95.0,
                "correct_words": 190,
                "wrong_words": 10
            }
        )

    def test_get_users_admin(self):
        """Test getting all users (admin only)"""
        return self.run_test(
            "Get Users (Admin)",
            "GET",
            "admin/users",
            200,
            use_admin=True
        )

    def test_add_user_admin(self):
        """Test adding new user (admin only)"""
        test_user_id = f"test_{datetime.now().strftime('%H%M%S')}"
        return self.run_test(
            "Add User (Admin)",
            "POST",
            "admin/users",
            200,
            data={
                "login_id": test_user_id,
                "password": "TestPass123!",
                "user_name": f"Test User {test_user_id}"
            },
            use_admin=True
        ), test_user_id

    def test_reset_password_admin(self, user_id):
        """Test resetting user password (admin only)"""
        return self.run_test(
            f"Reset Password (Admin) - {user_id}",
            "PUT",
            f"admin/users/{user_id}/reset-password",
            200,
            data={"new_password": "NewPass123!"},
            use_admin=True
        )

    def test_delete_user_admin(self, user_id):
        """Test deleting user (admin only)"""
        return self.run_test(
            f"Delete User (Admin) - {user_id}",
            "DELETE",
            f"admin/users/{user_id}",
            200,
            use_admin=True
        )

    def test_unauthorized_access(self):
        """Test unauthorized access to protected endpoints"""
        # Save current token
        original_token = self.token
        self.token = None
        
        success, _ = self.run_test(
            "Unauthorized Access to Words",
            "GET",
            "words",
            401
        )
        
        # Restore token
        self.token = original_token
        return success, {}

    def test_non_admin_access_to_admin_endpoints(self):
        """Test regular user access to admin endpoints"""
        # Use regular user token for admin endpoint
        return self.run_test(
            "Non-Admin Access to Admin Endpoint",
            "GET",
            "admin/users",
            403
        )

def main():
    print("🚀 Starting TypingTest Pro API Testing...")
    print("=" * 60)
    
    tester = TypingTestAPITester()
    
    # Test 1: Invalid login
    print("\n📋 AUTHENTICATION TESTS")
    print("-" * 30)
    tester.test_invalid_login()
    
    # Test 2: Regular user login
    user_login_success, user_data = tester.test_user_login("900726", "kd@123")
    if not user_login_success:
        print("❌ Regular user login failed, stopping user tests")
        return 1
    
    # Test 3: Admin login
    admin_login_success, admin_data = tester.test_admin_login("admink", "kadmin")
    if not admin_login_success:
        print("❌ Admin login failed, stopping admin tests")
        return 1
    
    # Test 4: Token verification
    tester.test_token_verification()
    
    # Test 5: Unauthorized access
    tester.test_unauthorized_access()
    
    # Test 6: Non-admin access to admin endpoints
    tester.test_non_admin_access_to_admin_endpoints()
    
    print("\n📋 TYPING TEST FUNCTIONALITY")
    print("-" * 30)
    
    # Test 7: Get words
    tester.test_get_words()
    
    # Test 8: Submit test result
    tester.test_submit_test_result()
    
    print("\n📋 ADMIN FUNCTIONALITY TESTS")
    print("-" * 30)
    
    # Test 9: Get users (admin)
    tester.test_get_users_admin()
    
    # Test 10: Add user (admin)
    add_success, test_user_id = tester.test_add_user_admin()
    
    if add_success:
        # Test 11: Reset password (admin)
        tester.test_reset_password_admin(test_user_id)
        
        # Test 12: Delete user (admin)
        tester.test_delete_user_admin(test_user_id)
    
    # Print final results
    print("\n" + "=" * 60)
    print("📊 FINAL TEST RESULTS")
    print("=" * 60)
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed / tester.tests_run * 100):.1f}%")
    
    if tester.failed_tests:
        print("\n❌ FAILED TESTS:")
        for i, test in enumerate(tester.failed_tests, 1):
            print(f"{i}. {test['test']}")
            if 'expected' in test:
                print(f"   Expected: {test['expected']}, Got: {test['actual']}")
            if 'error' in test:
                print(f"   Error: {test['error']}")
            print(f"   Endpoint: {test['endpoint']}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())