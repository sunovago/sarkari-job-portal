from fastapi import APIRouter

from app.api.v1.admin import (
    ads,
    auth,
    cms,
    content,
    dashboard,
    examinations,
    jobs,
    media,
    taxonomies,
    users_roles,
)

admin_router = APIRouter(prefix="/admin")
admin_router.include_router(auth.router)
admin_router.include_router(dashboard.router)
admin_router.include_router(jobs.router)
admin_router.include_router(examinations.router)
admin_router.include_router(taxonomies.router)
admin_router.include_router(media.router)
admin_router.include_router(cms.router)
admin_router.include_router(users_roles.router)
admin_router.include_router(ads.router)
admin_router.include_router(content.router)
