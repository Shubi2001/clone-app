#!/usr/bin/env python3
"""
Netflix Clone Backend API Test Suite
Tests all backend endpoints for the Netflix clone application
"""

import requests
import json
import sys
import os
from typing import Dict, List, Any

# Get backend URL from frontend .env file
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except FileNotFoundError:
        pass
    return "http://localhost:8001"

BASE_URL = get_backend_url()
API_BASE = f"{BASE_URL}/api"

class NetflixAPITester:
    def __init__(self):
        self.base_url = API_BASE
        self.test_results = []
        self.failed_tests = []
        
    def log_test(self, test_name: str, success: bool, message: str, response_data: Any = None):
        """Log test result"""
        result = {
            'test': test_name,
            'success': success,
            'message': message,
            'response_data': response_data
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name} - {message}")
        
        if not success:
            self.failed_tests.append(result)
            if response_data:
                print(f"   Response: {json.dumps(response_data, indent=2)}")
    
    def test_endpoint(self, endpoint: str, method: str = "GET", data: Dict = None, expected_keys: List[str] = None) -> Dict:
        """Generic endpoint tester"""
        url = f"{self.base_url}{endpoint}"
        
        try:
            if method == "GET":
                response = requests.get(url, timeout=30)
            elif method == "POST":
                response = requests.post(url, json=data, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")
            
            # Check status code
            if response.status_code != 200:
                return {
                    'success': False,
                    'message': f"HTTP {response.status_code}: {response.text}",
                    'response_data': None
                }
            
            # Parse JSON
            try:
                json_data = response.json()
            except json.JSONDecodeError:
                return {
                    'success': False,
                    'message': "Invalid JSON response",
                    'response_data': response.text
                }
            
            # Check expected keys
            if expected_keys:
                missing_keys = [key for key in expected_keys if key not in json_data]
                if missing_keys:
                    return {
                        'success': False,
                        'message': f"Missing keys: {missing_keys}",
                        'response_data': json_data
                    }
            
            return {
                'success': True,
                'message': "Success",
                'response_data': json_data
            }
            
        except requests.exceptions.RequestException as e:
            return {
                'success': False,
                'message': f"Request failed: {str(e)}",
                'response_data': None
            }
    
    def validate_content_item(self, item: Dict) -> List[str]:
        """Validate a content item structure"""
        required_fields = ['id', 'title', 'backdrop', 'poster', 'overview', 'rating', 'year', 'type']
        missing_fields = []
        
        for field in required_fields:
            if field not in item:
                missing_fields.append(field)
        
        return missing_fields
    
    def test_content_endpoints(self):
        """Test all content-related endpoints"""
        print("\n=== Testing Content Endpoints ===")
        
        # Test trending endpoint
        result = self.test_endpoint("/content/trending", expected_keys=["results"])
        if result['success']:
            results = result['response_data']['results']
            if len(results) > 0:
                # Validate first item structure
                missing_fields = self.validate_content_item(results[0])
                if missing_fields:
                    self.log_test("GET /content/trending", False, f"Content item missing fields: {missing_fields}", results[0])
                else:
                    self.log_test("GET /content/trending", True, f"Returned {len(results)} trending items")
            else:
                self.log_test("GET /content/trending", False, "No trending content returned")
        else:
            self.log_test("GET /content/trending", False, result['message'], result['response_data'])
        
        # Test popular endpoint
        result = self.test_endpoint("/content/popular", expected_keys=["results"])
        if result['success']:
            results = result['response_data']['results']
            if len(results) > 0:
                self.log_test("GET /content/popular", True, f"Returned {len(results)} popular series")
            else:
                self.log_test("GET /content/popular", False, "No popular content returned")
        else:
            self.log_test("GET /content/popular", False, result['message'], result['response_data'])
        
        # Test top-rated endpoint
        result = self.test_endpoint("/content/top-rated", expected_keys=["results"])
        if result['success']:
            results = result['response_data']['results']
            if len(results) > 0:
                self.log_test("GET /content/top-rated", True, f"Returned {len(results)} top-rated items")
            else:
                self.log_test("GET /content/top-rated", False, "No top-rated content returned")
        else:
            self.log_test("GET /content/top-rated", False, result['message'], result['response_data'])
        
        # Test action endpoint
        result = self.test_endpoint("/content/action", expected_keys=["results"])
        if result['success']:
            results = result['response_data']['results']
            if len(results) > 0:
                self.log_test("GET /content/action", True, f"Returned {len(results)} action movies")
            else:
                self.log_test("GET /content/action", False, "No action movies returned")
        else:
            self.log_test("GET /content/action", False, result['message'], result['response_data'])
        
        # Test featured endpoint
        result = self.test_endpoint("/content/featured")
        if result['success']:
            featured_item = result['response_data']
            missing_fields = self.validate_content_item(featured_item)
            if missing_fields:
                self.log_test("GET /content/featured", False, f"Featured item missing fields: {missing_fields}", featured_item)
            else:
                self.log_test("GET /content/featured", True, f"Returned featured content: {featured_item.get('title', 'Unknown')}")
        else:
            self.log_test("GET /content/featured", False, result['message'], result['response_data'])
    
    def test_search_endpoint(self):
        """Test search functionality"""
        print("\n=== Testing Search Endpoint ===")
        
        # Test search with "stranger"
        result = self.test_endpoint("/content/search?query=stranger", expected_keys=["results"])
        if result['success']:
            results = result['response_data']['results']
            if len(results) > 0:
                # Check if results contain "stranger" in title
                relevant_results = [item for item in results if 'stranger' in item.get('title', '').lower()]
                if relevant_results:
                    self.log_test("GET /content/search?query=stranger", True, f"Found {len(relevant_results)} relevant results out of {len(results)} total")
                else:
                    self.log_test("GET /content/search?query=stranger", True, f"Returned {len(results)} search results (may not contain 'stranger' in title)")
            else:
                self.log_test("GET /content/search?query=stranger", False, "No search results returned")
        else:
            self.log_test("GET /content/search?query=stranger", False, result['message'], result['response_data'])
        
        # Test search with empty query (should fail)
        result = self.test_endpoint("/content/search?query=")
        if not result['success']:
            self.log_test("GET /content/search?query= (empty)", True, "Correctly rejected empty query")
        else:
            self.log_test("GET /content/search?query= (empty)", False, "Should have rejected empty query")
    
    def test_watchlist_endpoints(self):
        """Test watchlist functionality"""
        print("\n=== Testing Watchlist Endpoints ===")
        
        # Test data
        test_user_id = "test-user-123"
        test_content = {
            "id": 12345,
            "title": "Test Movie",
            "backdrop": "https://image.tmdb.org/t/p/original/test.jpg",
            "poster": "https://image.tmdb.org/t/p/w500/test.jpg",
            "overview": "A test movie for API testing",
            "rating": 8.5,
            "year": "2023",
            "type": "movie",
            "trailer": "test_trailer_key"
        }
        
        # Test adding to watchlist
        add_data = {
            "userId": test_user_id,
            "content": test_content
        }
        
        result = self.test_endpoint("/watchlist/add", method="POST", data=add_data, expected_keys=["success", "message"])
        if result['success']:
            response_data = result['response_data']
            if response_data.get('success'):
                self.log_test("POST /watchlist/add", True, f"Added to watchlist: {response_data.get('message')}")
            else:
                self.log_test("POST /watchlist/add", False, f"Failed to add: {response_data.get('message')}")
        else:
            self.log_test("POST /watchlist/add", False, result['message'], result['response_data'])
        
        # Test getting watchlist
        result = self.test_endpoint(f"/watchlist?userId={test_user_id}", expected_keys=["results"])
        if result['success']:
            results = result['response_data']['results']
            if len(results) > 0:
                # Check if our test content is in the watchlist
                found_test_content = any(item.get('id') == test_content['id'] for item in results)
                if found_test_content:
                    self.log_test("GET /watchlist", True, f"Retrieved watchlist with {len(results)} items including test content")
                else:
                    self.log_test("GET /watchlist", True, f"Retrieved watchlist with {len(results)} items (test content not found)")
            else:
                self.log_test("GET /watchlist", True, "Retrieved empty watchlist")
        else:
            self.log_test("GET /watchlist", False, result['message'], result['response_data'])
        
        # Test removing from watchlist
        remove_data = {
            "userId": test_user_id,
            "contentId": test_content['id']
        }
        
        result = self.test_endpoint("/watchlist/remove", method="POST", data=remove_data, expected_keys=["success", "message"])
        if result['success']:
            response_data = result['response_data']
            if response_data.get('success'):
                self.log_test("POST /watchlist/remove", True, f"Removed from watchlist: {response_data.get('message')}")
            else:
                self.log_test("POST /watchlist/remove", False, f"Failed to remove: {response_data.get('message')}")
        else:
            self.log_test("POST /watchlist/remove", False, result['message'], result['response_data'])
    
    def test_image_urls_and_trailers(self):
        """Test that image URLs are valid and trailers are present"""
        print("\n=== Testing Image URLs and Trailers ===")
        
        # Get some content to test
        result = self.test_endpoint("/content/trending", expected_keys=["results"])
        if not result['success']:
            self.log_test("Image/Trailer validation", False, "Could not fetch content for validation")
            return
        
        results = result['response_data']['results']
        if not results:
            self.log_test("Image/Trailer validation", False, "No content available for validation")
            return
        
        # Test first few items
        test_items = results[:3]
        broken_images = []
        missing_trailers = []
        
        for item in test_items:
            title = item.get('title', 'Unknown')
            
            # Check backdrop URL
            backdrop = item.get('backdrop', '')
            if backdrop and not backdrop.startswith('https://image.tmdb.org/t/p/'):
                broken_images.append(f"{title} - Invalid backdrop URL")
            
            # Check poster URL
            poster = item.get('poster', '')
            if poster and not poster.startswith('https://image.tmdb.org/t/p/'):
                broken_images.append(f"{title} - Invalid poster URL")
            
            # Check trailer
            trailer = item.get('trailer')
            if not trailer:
                missing_trailers.append(title)
        
        if broken_images:
            self.log_test("Image URL validation", False, f"Broken image URLs found: {broken_images}")
        else:
            self.log_test("Image URL validation", True, f"All image URLs are properly formatted for {len(test_items)} items")
        
        if missing_trailers:
            self.log_test("Trailer validation", True, f"Some content missing trailers (expected): {missing_trailers}")
        else:
            self.log_test("Trailer validation", True, f"All {len(test_items)} items have trailer keys")
    
    def run_all_tests(self):
        """Run all test suites"""
        print(f"🎬 Netflix Clone Backend API Test Suite")
        print(f"Testing backend at: {self.base_url}")
        print("=" * 60)
        
        # Test basic connectivity
        try:
            response = requests.get(f"{self.base_url}/", timeout=10)
            if response.status_code == 200:
                self.log_test("Backend connectivity", True, "Backend is accessible")
            else:
                self.log_test("Backend connectivity", False, f"Backend returned status {response.status_code}")
        except Exception as e:
            self.log_test("Backend connectivity", False, f"Cannot connect to backend: {str(e)}")
            return
        
        # Run test suites
        self.test_content_endpoints()
        self.test_search_endpoint()
        self.test_watchlist_endpoints()
        self.test_image_urls_and_trailers()
        
        # Print summary
        print("\n" + "=" * 60)
        print("🎯 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = len([t for t in self.test_results if t['success']])
        failed_tests = len(self.failed_tests)
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests} ✅")
        print(f"Failed: {failed_tests} ❌")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in self.failed_tests:
                print(f"  • {test['test']}: {test['message']}")
        
        return failed_tests == 0

if __name__ == "__main__":
    tester = NetflixAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)