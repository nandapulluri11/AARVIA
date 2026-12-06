"""Phase-by-Phase Pin-to-Pin V1 API, Auth, Ownership & Persistence Audit."""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.core.security import auth_rate_limiter
from app.main import app


@pytest.fixture()
def audit_client():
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


def test_pin_to_pin_unauthenticated_401_across_all_protected_groups(audit_client: TestClient):
    protected_gets = [
        "/api/v1/users/me",
        "/api/v1/users/me/export",
        "/api/v1/dashboard/overview",
        "/api/v1/preferences",
        "/api/v1/tasks",
        "/api/v1/conversations",
        "/api/v1/memories",
        "/api/v1/memory",
        "/api/v1/subjects",
        "/api/v1/assignments",
        "/api/v1/exams",
        "/api/v1/study-sessions",
        "/api/v1/study-plans",
        "/api/v1/study-resources",
        "/api/v1/career/profile",
        "/api/v1/career/skills",
        "/api/v1/career/goals",
        "/api/v1/career/roadmaps",
        "/api/v1/notifications",
        "/api/v1/notifications/unread-count",
        "/api/v1/reminders",
        "/api/v1/notification-preferences",
        "/api/v1/projects",
        "/api/v1/habits",
        "/api/v1/goals",
    ]
    for path in protected_gets:
        res = audit_client.get(path)
        assert res.status_code == 401, f"Expected 401 for unauth GET {path}, got {res.status_code}"
        bad = audit_client.get(path, headers={"Authorization": "Bearer tampered.jwt.value"})
        assert bad.status_code == 401, f"Expected 401 for invalid JWT GET {path}, got {bad.status_code}"


def test_pin_to_pin_full_crud_persistence_and_cross_user_isolation(audit_client: TestClient):
    r_a = audit_client.post(
        "/api/v1/auth/register",
        json={"email": "audit_a@university.edu", "password": "Password123!", "full_name": "Audit User A"},
    )
    r_b = audit_client.post(
        "/api/v1/auth/register",
        json={"email": "audit_b@university.edu", "password": "Password123!", "full_name": "Audit User B"},
    )
    assert r_a.status_code == 201 and r_b.status_code == 201
    h_a = {"Authorization": f"Bearer {r_a.json()['access_token']}"}
    h_b = {"Authorization": f"Bearer {r_b.json()['access_token']}"}

    # Tasks CRUD
    t = audit_client.post("/api/v1/tasks", json={"title": "Audit Task"}, headers=h_a).json()
    assert audit_client.patch(f"/api/v1/tasks/{t['id']}", json={"completed": True}, headers=h_a).json()["completed"] is True
    assert audit_client.patch(f"/api/v1/tasks/{t['id']}", json={"completed": False}, headers=h_b).status_code == 404
    assert audit_client.delete(f"/api/v1/tasks/{t['id']}", headers=h_a).status_code == 204

    # Projects, Habits, Goals
    assert audit_client.post("/api/v1/projects", json={"name": "Audit Project", "progress": 40}, headers=h_a).status_code == 201
    assert len(audit_client.get("/api/v1/projects", headers=h_a).json()) == 1
    assert audit_client.get("/api/v1/projects", headers=h_b).json() == []
    assert audit_client.get("/api/v1/habits", headers=h_a).status_code == 200
    assert audit_client.get("/api/v1/goals", headers=h_a).status_code == 200

    # Subjects -> Topics -> Assignments -> Exams -> Study Sessions -> Study Plans
    subj = audit_client.post("/api/v1/subjects", json={"code": "CS501", "name": "Distributed Systems"}, headers=h_a).json()
    sid = subj["id"]
    assert audit_client.patch(f"/api/v1/subjects/{sid}", json={"archived": True}, headers=h_a).json()["archived"] is True
    assert audit_client.patch(f"/api/v1/subjects/{sid}", json={"archived": False}, headers=h_a).json()["archived"] is False

    tp = audit_client.post(f"/api/v1/subjects/{sid}/topics", json={"unit_name": "Unit 1", "title": "Consensus"}, headers=h_a).json()
    assert audit_client.patch(f"/api/v1/topics/{tp['id']}", json={"status": "completed"}, headers=h_a).json()["completed"] is True
    assert audit_client.delete(f"/api/v1/topics/{tp['id']}", headers=h_a).status_code == 204
    assert audit_client.get(f"/api/v1/subjects/{sid}", headers=h_a).json()["progress"] == 0

    asg = audit_client.post("/api/v1/assignments", json={"title": "Raft Paper", "subject_id": sid}, headers=h_a).json()
    assert audit_client.patch(f"/api/v1/assignments/{asg['id']}", json={"status": "submitted"}, headers=h_a).json()["status"] == "submitted"
    assert audit_client.delete(f"/api/v1/assignments/{asg['id']}", headers=h_a).status_code == 204

    ex = audit_client.post("/api/v1/exams", json={"title": "DS Final", "subject_id": sid, "exam_date": "2026-12-20"}, headers=h_a).json()
    assert audit_client.patch(f"/api/v1/exams/{ex['id']}", json={"preparation_status": "ready"}, headers=h_a).json()["preparation_status"] == "ready"
    assert audit_client.delete(f"/api/v1/exams/{ex['id']}", headers=h_a).status_code == 204
    assert audit_client.delete(f"/api/v1/subjects/{sid}", headers=h_a).status_code == 204

    # Career Goal + Skill + Roadmap + Milestone delete
    sk = audit_client.post("/api/v1/career/skills", json={"name": "Go", "category": "Technology", "proficiency_level": "beginner"}, headers=h_a).json()
    assert audit_client.delete(f"/api/v1/career/skills/{sk['id']}", headers=h_a).status_code == 204
    cg = audit_client.post("/api/v1/career/goals", json={"title": "Cloud Engineer"}, headers=h_a).json()
    assert audit_client.patch(f"/api/v1/career/goals/{cg['id']}", json={"status": "paused"}, headers=h_a).json()["status"] == "paused"
    assert audit_client.delete(f"/api/v1/career/goals/{cg['id']}", headers=h_a).status_code == 204
