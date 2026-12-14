import asyncio

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import AsyncSessionFactory
from app.models.taxonomy import Category, CategoryTranslation

REFERENCE_CATEGORIES = [
    ("QUALIFICATION", "10th-pass", "10वीं पास", "10th Pass", 1),
    ("QUALIFICATION", "12th-pass", "12वीं पास", "12th Pass", 2),
    ("QUALIFICATION", "graduate", "स्नातक", "Graduate", 3),
    ("STATE", "all-india", "अखिल भारतीय", "All India", 1),
    ("STATE", "uttar-pradesh", "उत्तर प्रदेश", "Uttar Pradesh", 2),
    ("STATE", "bihar", "बिहार", "Bihar", 3),
    ("EXAMINATION", "ssc", "SSC परीक्षाएं", "SSC", 1),
    ("EXAMINATION", "railway", "रेलवे परीक्षाएं", "Railway", 2),
    ("EXAMINATION", "banking", "बैंकिंग परीक्षाएं", "Banking", 3),
    ("EXAMINATION", "upsc", "UPSC परीक्षाएं", "UPSC", 4),
    ("EMPLOYMENT_TYPE", "PERMANENT", "स्थायी सरकारी नौकरियां", "Permanent Government Jobs", 1),
    ("EMPLOYMENT_TYPE", "CONTRACT", "संविदा नौकरियां", "Contractual Jobs", 2),
]


async def seed_reference_categories(session: AsyncSession) -> int:
    """Idempotently seed generic structural categories (never fake recruitment content)."""
    created = 0
    for cat_type, slug, name_hi, name_en, order in REFERENCE_CATEGORIES:
        existing = (
            await session.execute(select(Category).where(Category.slug == slug))
        ).scalar_one_or_none()
        if existing is not None:
            continue

        category = Category(
            category_type=cat_type,
            slug=slug,
            is_featured=True,
            is_active=True,
            display_order=order,
            translations=[
                CategoryTranslation(language="hi", name=name_hi),
                CategoryTranslation(language="en", name=name_en),
            ],
        )
        session.add(category)
        created += 1

    await session.flush()
    return created


async def main() -> None:
    async with AsyncSessionFactory() as session:
        count = await seed_reference_categories(session)
        await session.commit()
        print(f"Seeded {count} reference categories.")


if __name__ == "__main__":
    asyncio.run(main())
