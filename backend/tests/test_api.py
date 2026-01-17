import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.db.session import Base, get_db
from app.core.security import get_password_hash
from app.models import User, UserRole

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}

def test_register_and_login():
    # Register
    register_response = client.post(
        "/api/v1/auth/register",
        json={"email": "test@example.com", "password": "testpassword", "full_name": "Test User"}
    )
    assert register_response.status_code == 200
    
    # Login
    login_response = client.post(
        "/api/v1/auth/login",
        data={"username": "test@example.com", "password": "testpassword"}
    )
    assert login_response.status_code == 200
    assert "access_token" in login_response.json()

def test_create_ticket():
    # Auth
    client.post("/api/v1/auth/register", json={"email": "u@e.com", "password": "p", "full_name": "U"})
    token = client.post("/api/v1/auth/login", data={"username": "u@e.com", "password": "p"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    response = client.post(
        "/api/v1/tickets/",
        json={"title": "Test Ticket", "description": "Help!", "category": "General", "priority": "MEDIUM"},
        headers=headers
    )
    assert response.status_code == 200
    assert response.json()["title"] == "Test Ticket"
    assert response.json()["status"] == "NEW"

def test_ticket_state_machine_restriction():
    # Requester cannot change status
    client.post("/api/v1/auth/register", json={"email": "u@e.com", "password": "p", "full_name": "U", "role": "requester"})
    token = client.post("/api/v1/auth/login", data={"username": "u@e.com", "password": "p"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Create ticket
    t_id = client.post("/api/v1/tickets/", json={"title": "T", "category": "C"}, headers=headers).json()["id"]
    
    # Try change status
    response = client.patch(f"/api/v1/tickets/{t_id}/status", json={"status": "IN_PROGRESS"}, headers=headers)
    assert response.status_code == 403 # Forbidden
