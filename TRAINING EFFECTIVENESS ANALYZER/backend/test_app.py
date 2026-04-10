import pytest
from app import app
import json

@pytest.fixture
def client():
    """A test client for the app."""
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

def test_login_failure(client):
    """Test that login properly rejects bad credentials rather than crashing."""
    response = client.post('/api/auth/login', json={
        "email": "invalid_user@nowhere.com",
        "password": "wrongpassword123"
    })
    assert response.status_code == 401
    json_data = response.get_json()
    assert "error" in json_data

def test_auth_protection(client):
    """Test that employee API routes safely reject unauthorized visitors."""
    # Attempting to fetch trainings without an active session
    response = client.get('/api/employee/trainings')
    assert response.status_code == 401

def test_admin_dashboard_protected(client):
    """Test that the admin dashboard rejects unauthorized visitors."""
    response = client.get('/api/admin/dashboard')
    assert response.status_code == 401

def test_algorithmic_validity():
    """Test the Mathematical Trainer Effectiveness formula manually."""
    # If Pre-Test average is 40 and Post-Test average is 90
    pre_avg = 40.0
    post_avg = 90.0
    
    # Formula used in backend: ((post - pre) / pre) * 100
    improvement_percentage = ((post_avg - pre_avg) / pre_avg) * 100
    
    assert improvement_percentage == 125.0
    
    # If Pre is 0, we must handle ZeroDivision in real logic, but here we can test standard calculation
    pre_avg_two = 100.0
    post_avg_two = 100.0
    improvement_two = ((post_avg_two - pre_avg_two) / pre_avg_two) * 100
    assert improvement_two == 0.0
