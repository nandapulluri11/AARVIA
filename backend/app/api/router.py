from fastapi import APIRouter
from app.api_routes import ai_routes, auth_users, career_routes, modules, notification_routes, study_routes, tutor_routes
from app.core.config import get_settings

api_router = APIRouter()


@api_router.get("/health", tags=["health"])
def api_health():
    settings = get_settings()
    return {
        "status": "ok",
        "service": settings.app_name,
        "ai_mock_mode": settings.effective_ai_mock_mode,
    }


api_router.include_router(auth_users.router)
api_router.include_router(modules.router)
api_router.include_router(ai_routes.router)
api_router.include_router(study_routes.router)
api_router.include_router(tutor_routes.router)
api_router.include_router(career_routes.router)
api_router.include_router(notification_routes.router)
