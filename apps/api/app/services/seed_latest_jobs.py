"""Idempotent seeder for verified active Latest Jobs (Dec 2026 – Jan 2027)."""

import asyncio
from datetime import UTC, date, datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import AsyncSessionFactory
from app.models.content import (
    ContentEntry,
    ContentSection,
    ContentTemplate,
    ContentTranslation,
)
from app.models.job import Job, JobFee, JobTranslation, JobVacancy
from app.services.content_seed import ensure_default_content_metadata

LATEST_JOBS: list[dict[str, Any]] = [
    {
        "slug": "upsc-nda-1-2027",
        "template_code": "defence-recruitment",
        "category_code": "DEFENCE",
        "job_status": "APPLICATION_OPEN",
        "total_vacancies": 394,
        "qualification": "10+2 (Intermediate)",
        "state": "All India",
        "notification_date": date(2026, 12, 2),
        "application_start_date": date(2026, 12, 2),
        "application_end_date": date(2026, 12, 22),
        "exam_date": date(2027, 4, 11),
        "min_age": 16,
        "max_age": 19,
        "official_url": "https://upsc.gov.in",
        "apply_url": "https://upsconline.nic.in",
        "post_name": "Army, Navy & Air Force Wing (NDA / NA I)",
        "title_hi": "UPSC NDA एवं NA (I) भर्ती परीक्षा 2027 (394 पद)",
        "title_en": "UPSC NDA & NA (I) Examination 2027 (394 Posts)",
        "short_hi": "संघ लोक सेवा आयोग (UPSC) द्वारा NDA एवं NA (I) 2027 के 394 पदों के लिए आवेदन।",
        "short_en": (
            "Union Public Service Commission (UPSC) invites applications for 394 NDA & NA (I) "
            "2027 vacancies."
        ),
        "overview_hi": (
            "संघ लोक सेवा आयोग (UPSC) ने 2 दिसंबर 2026 को NDA एवं NA (I) 2027 की अधिसूचना "
            "जारी की है। आवेदन की अंतिम तिथि 22 दिसंबर 2026 (शाम 6:00 बजे) है और परीक्षा "
            "11 अप्रैल 2027 को आयोजित होगी।"
        ),
        "overview_en": (
            "UPSC released the NDA & NA (I) 2027 notification on December 2, 2026 for 394 posts. "
            "Online applications close on December 22, 2026 (6:00 PM) and the written exam "
            "will be held on April 11, 2027."
        ),
        "dates": [
            ("Notification Released", "अधिसूचना जारी", "02 Dec 2026"),
            ("Application Start", "आवेदन प्रारंभ", "02 Dec 2026"),
            ("Last Date to Apply", "अंतिम तिथि", "22 Dec 2026 (6:00 PM)"),
            ("Exam Date", "परीक्षा तिथि", "11 Apr 2027"),
        ],
        "fees": [
            ("General / OBC", "सामान्य / OBC", Decimal("100.00"), "₹100/-"),
            ("SC / ST / Female", "SC / ST / महिला", Decimal("0.00"), "₹0/- (छूट)"),
        ],
        "age_note_hi": "अविवाहित उम्मीदवार जिनका जन्म 01/07/2008 से 01/07/2011 के बीच हुआ हो।",
        "age_note_en": "Unmarried candidates born between 01/07/2008 and 01/07/2011.",
        "vacancies": [
            ("NDA / NA (I) 2027 Combined", "10+2 (Physics & Maths for AF/Navy)", 394),
        ],
    },
    {
        "slug": "upsc-cds-1-2027",
        "template_code": "defence-recruitment",
        "category_code": "DEFENCE",
        "job_status": "APPLICATION_OPEN",
        "total_vacancies": 451,
        "qualification": "Bachelor's Degree",
        "state": "All India",
        "notification_date": date(2026, 12, 2),
        "application_start_date": date(2026, 12, 2),
        "application_end_date": date(2026, 12, 22),
        "exam_date": date(2027, 4, 11),
        "min_age": 19,
        "max_age": 25,
        "official_url": "https://upsc.gov.in",
        "apply_url": "https://upsconline.nic.in",
        "post_name": "IMA, INA, AFA & OTA Officers",
        "title_hi": "UPSC CDS (I) भर्ती परीक्षा 2027 (451 पद)",
        "title_en": "UPSC CDS (I) Examination 2027 (451 Posts)",
        "short_hi": "UPSC संयुक्त रक्षा सेवा (CDS I) 2027 के 451 पदों पर भर्ती अधिसूचना।",
        "short_en": (
            "UPSC Combined Defence Services (CDS I) 2027 recruitment for 451 officer posts "
            "across IMA, INA, AFA, and OTA."
        ),
        "overview_hi": (
            "संघ लोक सेवा आयोग (UPSC) द्वारा CDS (I) 2027 के 451 पदों (IMA: 100, INA: 26, "
            "AFA: 32, OTA पुरुष: 275, OTA महिला: 18) के लिए आवेदन 22 दिसंबर 2026 तक आमंत्रित हैं।"
        ),
        "overview_en": (
            "UPSC invites applications for 451 CDS (I) 2027 vacancies across IMA (100), INA (26), "
            "AFA (32), OTA Men (275), and OTA Women (18) until December 22, 2026."
        ),
        "dates": [
            ("Notification Released", "अधिसूचना जारी", "02 Dec 2026"),
            ("Last Date to Apply", "अंतिम तिथि", "22 Dec 2026 (6:00 PM)"),
            ("Exam Date", "परीक्षा तिथि", "11 Apr 2027"),
        ],
        "fees": [
            ("General / OBC", "सामान्य / OBC", Decimal("200.00"), "₹200/-"),
            ("SC / ST / Female", "SC / ST / महिला", Decimal("0.00"), "₹0/- (छूट)"),
        ],
        "age_note_hi": "IMA/INA/AFA: 19–24 वर्ष | OTA: 19–25 वर्ष।",
        "age_note_en": "IMA/INA/AFA: 19–24 years | OTA: 19–25 years.",
        "vacancies": [
            ("Indian Military Academy (IMA)", "Bachelor's Degree", 100),
            ("Indian Naval Academy (INA)", "Engineering Degree", 26),
            ("Air Force Academy (AFA)", "Graduation with Physics/Maths in 10+2", 32),
            ("Officers Training Academy (OTA Men)", "Bachelor's Degree", 275),
            ("Officers Training Academy (OTA Women)", "Bachelor's Degree", 18),
        ],
    },
    {
        "slug": "rbi-grade-a-2026-27",
        "template_code": "banking-recruitment",
        "category_code": "BANKING",
        "job_status": "APPLICATION_OPEN",
        "total_vacancies": 40,
        "qualification": "Graduation (55%) / Post-Graduation",
        "state": "All India",
        "notification_date": date(2026, 12, 1),
        "application_start_date": date(2026, 12, 1),
        "application_end_date": date(2026, 12, 24),
        "exam_date": date(2027, 1, 18),
        "min_age": 21,
        "max_age": 28,
        "official_url": "https://rbi.org.in",
        "apply_url": "https://rbi.org.in",
        "post_name": "Officers in Grade 'A' (DR) - General",
        "title_hi": "RBI ग्रेड 'A' अधिकारी भर्ती 2026–27 (40 पद)",
        "title_en": "RBI Officers Grade 'A' Recruitment 2026–27 (40 Posts)",
        "short_hi": "भारतीय रिज़र्व बैंक (RBI) में ग्रेड 'A' (सामान्य) के 40 पदों पर भर्ती।",
        "short_en": (
            "Reserve Bank of India (RBI) invites applications for 40 Officers in Grade 'A' "
            "(General) posts."
        ),
        "overview_hi": (
            "भारतीय रिज़र्व बैंक (RBI) ने CSG कैडर में ग्रेड 'A' अधिकारी (सामान्य) के 40 पदों "
            "के लिए आवेदन आमंत्रित किए हैं। अंतिम तिथि 24 दिसंबर 2026 और परीक्षा 18 जनवरी 2027 है।"
        ),
        "overview_en": (
            "Reserve Bank of India (RBI) has released recruitment for 40 Grade 'A' Officer "
            "(General) posts. Last date to apply is December 24, 2026; exam on January 18, 2027."
        ),
        "dates": [
            ("Application Last Date", "आवेदन अंतिम तिथि", "24 Dec 2026"),
            ("Phase-I Exam Date", "परीक्षा तिथि", "18 Jan 2027"),
        ],
        "fees": [
            ("General / OBC / EWS", "सामान्य / OBC / EWS", Decimal("850.00"), "₹850 + 18% GST"),
            ("SC / ST / PwBD", "SC / ST / दिव्यांग", Decimal("100.00"), "₹100 + 18% GST"),
        ],
        "age_note_hi": "01/12/2026 के अनुसार 21 से 28 वर्ष (नियमानुसार छूट)।",
        "age_note_en": "21 to 28 years as on 01/12/2026 (relaxation as per RBI rules).",
        "vacancies": [
            ("Officer Grade 'A' (DR) - General", "Graduation (55%) or PG Pass", 40),
        ],
    },
    {
        "slug": "nsc-recruitment-2026-27",
        "template_code": "general-recruitment",
        "category_code": "OTHER",
        "job_status": "UPCOMING",
        "total_vacancies": 177,
        "qualification": "B.Sc Agri / B.Com / Diploma / MBA",
        "state": "All India",
        "notification_date": date(2026, 12, 5),
        "application_start_date": date(2026, 12, 9),
        "application_end_date": date(2027, 1, 8),
        "exam_date": date(2027, 2, 21),
        "min_age": 18,
        "max_age": 30,
        "official_url": "https://www.indiaseeds.com",
        "apply_url": "https://www.indiaseeds.com",
        "post_name": "Management Trainee, Junior Officer & Trainee",
        "title_hi": "राष्ट्रीय बीज निगम (NSCL) भर्ती 2026–27 (177 पद)",
        "title_en": "National Seeds Corporation (NSCL) Recruitment 2026–27 (177 Posts)",
        "short_hi": "नेशनल सीड्स कॉर्पोरेशन लिमिटेड में मैनेजमेंट ट्रेनी व ट्रेनी के 177 पद।",
        "short_en": (
            "National Seeds Corporation Limited (NSCL) recruitment for 177 Management Trainee, "
            "Junior Officer, and Trainee posts."
        ),
        "overview_hi": (
            "NSCL ने विभिन्न ट्रेनी, डिप्लोमा ट्रेनी, जूनियर ऑफिसर और मैनेजमेंट ट्रेनी के 177 "
            "पदों पर भर्ती जारी की है। आवेदन 9 दिसंबर 2026 से 8 जनवरी 2027 तक होंगे।"
        ),
        "overview_en": (
            "NSCL has announced 177 vacancies across Management Trainee, Junior Officer, Diploma "
            "Trainee, and Trainee cadres. Applications open Dec 9, 2026 to Jan 8, 2027."
        ),
        "dates": [
            ("Application Start Date", "आवेदन प्रारंभ", "09 Dec 2026"),
            ("Last Date to Apply", "अंतिम तिथि", "08 Jan 2027"),
            ("Tentative CBT Exam", "संभावित CBT परीक्षा", "21 Feb 2027"),
        ],
        "fees": [
            ("General / OBC / EWS / ESM", "सामान्य / OBC / EWS", Decimal("1350.00"), "₹1,350/-"),
            ("SC / ST / PwD", "SC / ST / दिव्यांग", Decimal("500.00"), "₹500/-"),
        ],
        "age_note_hi": "ट्रेनी: 18–27 वर्ष | जूनियर ऑफिसर: अधिकतम 30 वर्ष (08/01/2027 तक)।",
        "age_note_en": "Trainee: 18–27 years | Junior Officer: Max 30 years (as on 08/01/2027).",
        "vacancies": [
            (
                "Management Trainee / Junior Officer / Trainee",
                "Post-wise Agri/Com/Diploma/MBA",
                177,
            ),
        ],
    },
]


async def seed_all_latest_jobs(db: AsyncSession) -> tuple[int, int]:
    """Idempotently seed verified latest jobs into ContentEntry and Job tables."""
    types = await ensure_default_content_metadata(db)
    rec_type = types["recruitment"]
    templates = {
        t.code: t for t in (await db.execute(select(ContentTemplate))).scalars().all()
    }
    now = datetime.now(UTC)
    c_count = 0
    j_count = 0

    for item in LATEST_JOBS:
        slug = str(item["slug"])
        tpl = templates.get(str(item["template_code"]))

        existing_c = (
            await db.execute(select(ContentEntry).where(ContentEntry.slug == slug))
        ).scalar_one_or_none()
        if existing_c is None:
            entry = ContentEntry(
                content_type_id=rec_type.id,
                template_id=tpl.id if tpl else None,
                slug=slug,
                publication_status="PUBLISHED",
                published_at=now,
                category_code=str(item["category_code"]),
                application_status=str(item["job_status"]),
                post_name=str(item["post_name"]),
                total_vacancies=int(item["total_vacancies"]),
                qualification_category=str(item["qualification"]),
                employment_type="PERMANENT",
                job_location=str(item["state"]),
                notification_date=item["notification_date"],
                application_start_date=item["application_start_date"],
                application_end_date=item["application_end_date"],
                exam_date=item["exam_date"],
                official_source_url=str(item["official_url"]),
                last_verified_at=now,
            )
            db.add(entry)
            await db.flush()

            db.add_all(
                [
                    ContentTranslation(
                        content_entry_id=entry.id,
                        language="hi",
                        title=str(item["title_hi"]),
                        short_description=str(item["short_hi"]),
                        seo_title=str(item["title_hi"]),
                        seo_description=str(item["short_hi"]),
                        is_verified=True,
                        is_published=True,
                        completeness_score=100,
                    ),
                    ContentTranslation(
                        content_entry_id=entry.id,
                        language="en",
                        title=str(item["title_en"]),
                        short_description=str(item["short_en"]),
                        seo_title=str(item["title_en"]),
                        seo_description=str(item["short_en"]),
                        is_verified=True,
                        is_published=True,
                        completeness_score=100,
                    ),
                ]
            )

            sections_spec = [
                (
                    "overview",
                    "rich_text",
                    "भर्ती अवलोकन",
                    "Recruitment Overview",
                    {"paragraphs": [item["overview_hi"]]},
                    {"paragraphs": [item["overview_en"]]},
                ),
                (
                    "important_dates",
                    "date_table",
                    "महत्वपूर्ण तिथियां",
                    "Important Dates",
                    {
                        "columns": ["विवरण", "तिथि"],
                        "rows": [{"विवरण": d[1], "तिथि": d[2]} for d in item["dates"]],
                    },
                    {
                        "columns": ["Event", "Date"],
                        "rows": [{"Event": d[0], "Date": d[2]} for d in item["dates"]],
                    },
                ),
                (
                    "application_fee",
                    "fee_table",
                    "आवेदन शुल्क",
                    "Application Fee",
                    {
                        "columns": ["श्रेणी", "शुल्क"],
                        "rows": [{"श्रेणी": f[1], "शुल्क": f[3]} for f in item["fees"]],
                    },
                    {
                        "columns": ["Category", "Fee"],
                        "rows": [{"Category": f[0], "Fee": f[3]} for f in item["fees"]],
                    },
                ),
                (
                    "age_limit",
                    "simple_text",
                    "आयु सीमा",
                    "Age Limit",
                    {"text": item["age_note_hi"]},
                    {"text": item["age_note_en"]},
                ),
                (
                    "vacancy_details",
                    "vacancy_table",
                    "रिक्ति विवरण",
                    "Vacancy Details",
                    {
                        "columns": ["पद का नाम", "योग्यता", "कुल पद"],
                        "rows": [
                            {"पद का नाम": v[0], "योग्यता": v[1], "कुल पद": v[2]}
                            for v in item["vacancies"]
                        ],
                    },
                    {
                        "columns": ["Post Name", "Eligibility", "Total Posts"],
                        "rows": [
                            {"Post Name": v[0], "Eligibility": v[1], "Total Posts": v[2]}
                            for v in item["vacancies"]
                        ],
                    },
                ),
                (
                    "important_links",
                    "important_links",
                    "महत्वपूर्ण लिंक",
                    "Important Links",
                    {
                        "links": [
                            {"label": "ऑनलाइन आवेदन पोर्टल", "url": item["apply_url"]},
                            {"label": "आधिकारिक वेबसाइट", "url": item["official_url"]},
                        ]
                    },
                    {
                        "links": [
                            {"label": "Apply Online Portal", "url": item["apply_url"]},
                            {"label": "Official Website", "url": item["official_url"]},
                        ]
                    },
                ),
            ]
            for idx, (key, stype, t_hi, t_en, p_hi, p_en) in enumerate(sections_spec):
                db.add(
                    ContentSection(
                        content_entry_id=entry.id,
                        section_key=key,
                        section_type=stype,
                        title_hi=t_hi,
                        title_en=t_en,
                        is_enabled=True,
                        sort_order=idx,
                        payload_hi=p_hi,
                        payload_en=p_en,
                    )
                )
            c_count += 1

        existing_j = (await db.execute(select(Job).where(Job.slug == slug))).scalar_one_or_none()
        if existing_j is None:
            job = Job(
                slug=slug,
                category_code=str(item["category_code"]),
                job_status=str(item["job_status"]),
                total_vacancies=int(item["total_vacancies"]),
                employment_type="PERMANENT",
                qualification=str(item["qualification"]),
                state=str(item["state"]),
                notification_date=item["notification_date"],
                application_start_date=item["application_start_date"],
                application_end_date=item["application_end_date"],
                examination_date=item["exam_date"],
                minimum_age=int(item["min_age"]),
                maximum_age=int(item["max_age"]),
                official_notification_url=str(item["official_url"]),
                official_website_url=str(item["official_url"]),
                apply_online_url=str(item["apply_url"]),
                publication_status="PUBLISHED",
                published_at=now,
            )
            db.add(job)
            await db.flush()
            db.add_all(
                [
                    JobTranslation(
                        job_id=job.id,
                        language="hi",
                        title=str(item["title_hi"]),
                        short_description=str(item["short_hi"]),
                        seo_title=str(item["title_hi"]),
                        seo_description=str(item["short_hi"]),
                    ),
                    JobTranslation(
                        job_id=job.id,
                        language="en",
                        title=str(item["title_en"]),
                        short_description=str(item["short_en"]),
                        seo_title=str(item["title_en"]),
                        seo_description=str(item["short_en"]),
                    ),
                ]
            )
            for f in item["fees"]:
                db.add(JobFee(job_id=job.id, category_name=str(f[0]), amount=f[2]))
            for v in item["vacancies"]:
                db.add(JobVacancy(job_id=job.id, post_name=str(v[0]), vacancy_count=int(v[2])))
            j_count += 1

    await db.commit()
    return c_count, j_count


async def _main() -> None:
    async with AsyncSessionFactory() as db:
        c, j = await seed_all_latest_jobs(db)
    print(f"Latest jobs seeded -> dynamic_content={c}, jobs={j}")


if __name__ == "__main__":
    asyncio.run(_main())
