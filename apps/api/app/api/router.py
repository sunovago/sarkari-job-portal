from fastapi import APIRouter

from app.api.v1 import health, system
from app.api.v1.admin import admin_router
from app.api.v1.endpoints import (
    admit_cards,
    ads,
    answer_keys,
    categories,
    content,
    departments,
    filters,
    jobs,
    organizations,
    results,
    search,
    seo,
)

api_v1_router = APIRouter()
api_v1_router.include_router(health.router)
api_v1_router.include_router(system.router)
api_v1_router.include_router(jobs.router)
api_v1_router.include_router(results.router)
api_v1_router.include_router(admit_cards.router)
api_v1_router.include_router(answer_keys.router)
api_v1_router.include_router(categories.router)
api_v1_router.include_router(search.router)
api_v1_router.include_router(filters.router)
api_v1_router.include_router(organizations.router)
api_v1_router.include_router(departments.router)
api_v1_router.include_router(ads.router)
api_v1_router.include_router(seo.router)
api_v1_router.include_router(content.router)
api_v1_router.include_router(admin_router)
