import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.core.security import auth_rate_limiter
from app.main import app


@pytest.fixture()
def client():
    auth_rate_limiter._hits.clear()
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


def _register_and_headers(client: TestClient, email: str, name: str) -> dict[str, str]:
    res = client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "Password123!", "full_name": name},
    )
    assert res.status_code == 201, res.text
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_and_readiness(client: TestClient):
    assert client.get("/health").status_code == 200
    assert client.get("/ready").status_code == 200
    v1 = client.get("/api/v1/health")
    assert v1.status_code == 200
    assert v1.json()["ai_mock_mode"] is True


def test_auth_lifecycle_and_protected_routes(client: TestClient):
    # Unauthenticated request rejected
    assert client.get("/api/v1/users/me").status_code == 401

    headers = _register_and_headers(client, "nanda@university.edu", "Nanda Kishore")
    me = client.get("/api/v1/users/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["full_name"] == "Nanda Kishore"

    # Duplicate email returns 409
    dup = client.post(
        "/api/v1/auth/register",
        json={"email": "nanda@university.edu", "password": "Password123!", "full_name": "Dup"},
    )
    assert dup.status_code == 409

    # Wrong password returns 401
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": "nanda@university.edu", "password": "wrong-password"},
    )
    assert bad_login.status_code == 401

    # Valid login succeeds
    ok_login = client.post(
        "/api/v1/auth/login",
        json={"email": "nanda@university.edu", "password": "Password123!"},
    )
    assert ok_login.status_code == 200


def test_cross_user_data_isolation(client: TestClient):
    user_a = _register_and_headers(client, "student_a@university.edu", "Student A")
    user_b = _register_and_headers(client, "student_b@university.edu", "Student B")

    # User A creates a task and a memory
    t = client.post("/api/v1/tasks", json={"title": "A private task"}, headers=user_a)
    assert t.status_code == 201
    task_id = t.json()["id"]

    m = client.post("/api/v1/memory", json={"category": "Academic", "content": "A private memory"}, headers=user_a)
    assert m.status_code == 201
    mem_id = m.json()["id"]

    # User B cannot see, update, or delete User A's records
    assert client.get("/api/v1/tasks", headers=user_b).json() == []
    assert client.patch(f"/api/v1/tasks/{task_id}", json={"completed": True}, headers=user_b).status_code == 404
    assert client.delete(f"/api/v1/tasks/{task_id}", headers=user_b).status_code == 404
    assert client.delete(f"/api/v1/memory/{mem_id}", headers=user_b).status_code == 404


def test_ai_companion_persistence_and_approval_flow(client: TestClient):
    headers = _register_and_headers(client, "ai_user@university.edu", "AI User")

    conv = client.post("/api/v1/conversations", json={"title": "DBMS Plan"}, headers=headers)
    assert conv.status_code == 201
    conv_id = conv.json()["id"]

    # Sending a planning prompt creates an action proposal awaiting approval (no task created yet!)
    msg = client.post(
        f"/api/v1/conversations/{conv_id}/messages",
        json={"content": "Create a study plan for DBMS"},
        headers=headers,
    )
    assert msg.status_code == 200
    body = msg.json()
    assert body["is_mock"] is True
    assert body["action_proposal"]["state"] == "pending_approval"
    proposal_id = body["action_proposal"]["id"]

    # Task list is still empty prior to approval
    assert client.get("/api/v1/tasks", headers=headers).json() == []

    # Approve action -> executes tool and persists task
    approved = client.post(f"/api/v1/actions/{proposal_id}/approve", headers=headers)
    assert approved.status_code == 200
    assert approved.json()["state"] == "completed"

    tasks = client.get("/api/v1/tasks", headers=headers).json()
    assert len(tasks) == 1
    assert "Study block" in tasks[0]["title"]


def test_memory_preference_enforcement_and_dashboard_overview(client: TestClient):
    headers = _register_and_headers(client, "mem_user@university.edu", "Mem User")

    # Disable memory globally
    pref = client.patch("/api/v1/users/me/preferences", json={"memory_enabled": False}, headers=headers)
    assert pref.status_code == 200
    assert pref.json()["memory_enabled"] is False

    # Creating memory when disabled is blocked (403)
    blocked = client.post(
        "/api/v1/memory",
        json={"category": "Profile", "content": "Should be blocked"},
        headers=headers,
    )
    assert blocked.status_code == 403

    # Dashboard overview aggregates real persisted data
    client.post("/api/v1/studies/subjects", json={"code": "DBMS", "name": "DBMS", "progress": 70}, headers=headers)
    dash = client.get("/api/v1/dashboard/overview", headers=headers)
    assert dash.status_code == 200
    assert dash.json()["metrics"]["study_progress"] == 70
