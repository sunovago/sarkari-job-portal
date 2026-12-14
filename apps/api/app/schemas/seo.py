from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SitemapEntityEntry(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    updated_at: datetime | None = None
    languages: list[str]
    category_type: str | None = None
    route_prefix: str | None = None


class SitemapFeedResponse(BaseModel):
    jobs: list[SitemapEntityEntry]
    results: list[SitemapEntityEntry]
    admit_cards: list[SitemapEntityEntry]
    answer_keys: list[SitemapEntityEntry]
    categories: list[SitemapEntityEntry]
    pages: list[SitemapEntityEntry]
    dynamic_content: list[SitemapEntityEntry] = []
    noindex_routes: list[str]


class PublicSeoOverride(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    route_pattern: str
    title_hi: str | None = None
    title_en: str | None = None
    description_hi: str | None = None
    description_en: str | None = None
    canonical_url: str | None = None
    og_image_url: str | None = None
    noindex: bool = False
