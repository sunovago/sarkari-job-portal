"""Idempotent seeder for UP Police SI Recruitment 2027 (1,668 Posts)."""

import asyncio
from datetime import UTC, date, datetime
from decimal import Decimal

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

SLUG = "up-police-si-2027"


async def seed_up_police_si(db: AsyncSession) -> tuple[bool, bool]:
    """Create UP Police SI 2027 in both P13 Dynamic Content Engine and legacy Jobs table."""
    types = await ensure_default_content_metadata(db)
    rec_type = types["recruitment"]
    tpl = (
        await db.execute(
            select(ContentTemplate).where(ContentTemplate.code == "police-recruitment")
        )
    ).scalar_one_or_none()

    now = datetime.now(UTC)
    created_content = False
    existing_entry = (
        await db.execute(select(ContentEntry).where(ContentEntry.slug == SLUG))
    ).scalar_one_or_none()

    if existing_entry is None:
        entry = ContentEntry(
            content_type_id=rec_type.id,
            template_id=tpl.id if tpl else None,
            slug=SLUG,
            publication_status="PUBLISHED",
            published_at=now,
            category_code="POLICE",
            application_status="APPLICATION_OPEN",
            advertisement_number="PRPB-B (Sub Inspector Cadre)-25/2026",
            post_name="Sub Inspector (SI) / Platoon Commander",
            total_vacancies=1668,
            qualification_category="Bachelor's Degree (Graduation)",
            employment_type="PERMANENT",
            job_location="Uttar Pradesh",
            notification_date=date(2026, 12, 4),
            application_start_date=date(2026, 12, 5),
            application_end_date=date(2027, 1, 4),
            official_source_url="https://uppbpb.gov.in",
            notification_number="PRPB-B (Sub Inspector Cadre)-25/2026",
            last_verified_at=now,
            verification_notes="Verified against UPPRPB official notification details.",
        )
        db.add(entry)
        await db.flush()

        db.add_all(
            [
                ContentTranslation(
                    content_entry_id=entry.id,
                    language="hi",
                    title="यूपी पुलिस SI भर्ती 2027 (1,668 पद)",
                    short_description=(
                        "उत्तर प्रदेश पुलिस भर्ती एवं प्रोन्नति बोर्ड (UPPRPB) ने सब इंस्पेक्टर "
                        "एवं प्लाटून कमांडर के 1,668 पदों पर भर्ती अधिसूचना जारी की है।"
                    ),
                    seo_title="UP Police SI Recruitment 2027 - 1668 Posts Online Form",
                    seo_description=(
                        "UP Police SI 2027: 1668 पद, आवेदन तिथि 5 दिसंबर 2026 से 4 जनवरी 2027, "
                        "योग्यता, शुल्क, आयु सीमा और शारीरिक पात्रता विवरण।"
                    ),
                    is_verified=True,
                    is_published=True,
                    completeness_score=100,
                ),
                ContentTranslation(
                    content_entry_id=entry.id,
                    language="en",
                    title="UP Police SI Recruitment 2027 (1,668 Posts)",
                    short_description=(
                        "Uttar Pradesh Police Recruitment and Promotion Board (UPPRPB) has "
                        "released the notification for 1,668 Sub-Inspector and Platoon Commander "
                        "posts."
                    ),
                    seo_title="UP Police SI Recruitment 2027 - 1668 Posts Online Form",
                    seo_description=(
                        "UP Police SI Recruitment 2027: Apply online from Dec 5, 2026 to Jan 4, "
                        "2027 for 1,668 vacancies. Check eligibility, fee & PST/PET."
                    ),
                    is_verified=True,
                    is_published=True,
                    completeness_score=100,
                ),
            ]
        )

        sections = [
            (
                "overview",
                "rich_text",
                "भर्ती अवलोकन",
                "Recruitment Overview",
                {
                    "paragraphs": [
                        "उत्तर प्रदेश पुलिस भर्ती एवं प्रोन्नति बोर्ड (UPPRPB) ने विज्ञापन संख्या "
                        "PRPB-B (Sub Inspector Cadre)-25/2026 के अंतर्गत कुल 1,668 पदों के लिए "
                        "ऑनलाइन आवेदन आमंत्रित किए हैं।",
                        "आवेदन प्रक्रिया 5 दिसंबर 2026 से शुरू होकर 4 जनवरी 2027 तक चलेगी। "
                        "आवेदन के लिए OTR (One Time Registration) अनिवार्य है।",
                    ]
                },
                {
                    "paragraphs": [
                        "Uttar Pradesh Police Recruitment and Promotion Board (UPPRPB) has invited "
                        "online applications for 1,668 Sub-Inspector and equivalent posts under "
                        "Advertisement No. PRPB-B (Sub Inspector Cadre)-25/2026.",
                        "Online applications run from December 5, 2026 to January 4, 2027. "
                        "Mandatory One Time Registration (OTR) is required via apply.upprpb.in.",
                    ]
                },
            ),
            (
                "important_dates",
                "date_table",
                "महत्वपूर्ण तिथियां",
                "Important Dates",
                {
                    "columns": ["विवरण", "तिथि"],
                    "rows": [
                        {"विवरण": "अधिसूचना जारी तिथि", "तिथि": "04 दिसंबर 2026"},
                        {"विवरण": "आवेदन प्रारंभ तिथि", "तिथि": "05 दिसंबर 2026"},
                        {"विवरण": "आवेदन एवं शुल्क अंतिम तिथि", "तिथि": "04 जनवरी 2027"},
                        {"विवरण": "शुल्क समायोजन अंतिम तिथि", "तिथि": "07 जनवरी 2027"},
                    ],
                },
                {
                    "columns": ["Event", "Date"],
                    "rows": [
                        {"Event": "Notification Released", "Date": "04 Dec 2026"},
                        {"Event": "Application Start Date", "Date": "05 Dec 2026"},
                        {"Event": "Last Date to Apply & Pay Fee", "Date": "04 Jan 2027"},
                        {"Event": "Fee Adjustment Last Date", "Date": "07 Jan 2027"},
                    ],
                },
            ),
            (
                "application_fee",
                "fee_table",
                "आवेदन शुल्क",
                "Application Fee",
                {
                    "columns": ["श्रेणी", "शुल्क"],
                    "rows": [
                        {"श्रेणी": "सामान्य / EWS / OBC", "शुल्क": "₹500/-"},
                        {"श्रेणी": "SC / ST / महिला", "शुल्क": "₹400/-"},
                    ],
                },
                {
                    "columns": ["Category", "Fee"],
                    "rows": [
                        {"Category": "General / EWS / OBC", "Fee": "₹500/-"},
                        {"Category": "SC / ST / Female", "Fee": "₹400/-"},
                    ],
                },
            ),
            (
                "age_limit",
                "table",
                "आयु सीमा (01/07/2026 के अनुसार)",
                "Age Limit (As on 01/07/2026)",
                {
                    "columns": ["विवरण", "आयु"],
                    "rows": [
                        {"विवरण": "न्यूनतम आयु", "आयु": "21 वर्ष"},
                        {"विवरण": "अधिकतम आयु", "आयु": "28 वर्ष"},
                        {"विवरण": "जन्म तिथि सीमा", "आयु": "01/07/1998 से 01/07/2005 (नियमानुसार छूट)"},
                    ],
                },
                {
                    "columns": ["Criteria", "Age"],
                    "rows": [
                        {"Criteria": "Minimum Age", "Age": "21 Years"},
                        {"Criteria": "Maximum Age", "Age": "28 Years"},
                        {
                            "Criteria": "DOB Range",
                            "Age": "01/07/1998 to 01/07/2005 (Relaxation as per rules)",
                        },
                    ],
                },
            ),
            (
                "vacancy_details",
                "vacancy_table",
                "पदवार रिक्तियां (कुल: 1,668)",
                "Vacancy Details (Total: 1,668)",
                {
                    "columns": ["पद का नाम", "पात्रता", "कुल पद"],
                    "rows": [
                        {
                            "पद का नाम": "सब इंस्पेक्टर (सिविल पुलिस) - पुरुष/महिला",
                            "पात्रता": "स्नातक डिग्री",
                            "कुल पद": 115,
                        },
                        {
                            "पद का नाम": "प्लाटून कमांडर (PAC) / SI (सशस्त्र पुलिस) - पुरुष",
                            "पात्रता": "स्नातक डिग्री",
                            "कुल पद": 1513,
                        },
                        {
                            "पद का नाम": "प्लाटून कमांडर / SI (SSF) - पुरुष",
                            "पात्रता": "स्नातक डिग्री",
                            "कुल पद": 40,
                        },
                    ],
                },
                {
                    "columns": ["Post Name", "Eligibility", "Total Posts"],
                    "rows": [
                        {
                            "Post Name": "Sub-Inspector (Civil Police) [Male/Female]",
                            "Eligibility": "Bachelor's Degree",
                            "Total Posts": 115,
                        },
                        {
                            "Post Name": "Platoon Commander (PAC) / SI (Armed Police) [Male]",
                            "Eligibility": "Bachelor's Degree",
                            "Total Posts": 1513,
                        },
                        {
                            "Post Name": "Platoon Commander / SI (Special Security Force) [Male]",
                            "Eligibility": "Bachelor's Degree",
                            "Total Posts": 40,
                        },
                    ],
                },
            ),
            (
                "physical_eligibility",
                "table",
                "शारीरिक पात्रता (PST & PET)",
                "Physical Eligibility (PST & PET)",
                {
                    "columns": ["श्रेणी", "पुरुष ऊंचाई", "पुरुष सीना", "महिला ऊंचाई", "दौड़ (PET)"],
                    "rows": [
                        {
                            "श्रेणी": "Gen / OBC / SC",
                            "पुरुष ऊंचाई": "168 सेमी",
                            "पुरुष सीना": "79–84 सेमी",
                            "महिला ऊंचाई": "152 सेमी",
                            "दौड़ (PET)": "पुरुष: 4.8 किमी (28 मिनट) | महिला: 2.4 किमी (16 मिनट)",
                        },
                        {
                            "श्रेणी": "ST",
                            "पुरुष ऊंचाई": "160 सेमी",
                            "पुरुष सीना": "77–82 सेमी",
                            "महिला ऊंचाई": "147 सेमी",
                            "दौड़ (PET)": "न्यूनतम महिला वजन: 40 किग्रा",
                        },
                    ],
                },
                {
                    "columns": [
                        "Category",
                        "Male Height",
                        "Male Chest",
                        "Female Height",
                        "Running (PET)",
                    ],
                    "rows": [
                        {
                            "Category": "Gen / OBC / SC",
                            "Male Height": "168 cm",
                            "Male Chest": "79–84 cm",
                            "Female Height": "152 cm",
                            "Running (PET)": "Male: 4.8 km in 28 min | Female: 2.4 km in 16 min",
                        },
                        {
                            "Category": "ST",
                            "Male Height": "160 cm",
                            "Male Chest": "77–82 cm",
                            "Female Height": "147 cm",
                            "Running (PET)": "Female Min Weight: 40 kg",
                        },
                    ],
                },
            ),
            (
                "selection_process",
                "timeline",
                "चयन प्रक्रिया",
                "Selection Process",
                {
                    "steps": [
                        {"title": "लिखित परीक्षा (OMR आधारित - 400 अंक)"},
                        {"title": "दस्तावेज़ सत्यापन एवं शारीरिक मानक परीक्षण (DV/PST)"},
                        {"title": "शारीरिक दक्षता परीक्षा (PET - दौड़)"},
                        {"title": "चिकित्सा परीक्षण (Medical Examination)"},
                        {"title": "अंतिम मेरिट सूची"},
                    ]
                },
                {
                    "steps": [
                        {"title": "Written Examination (OMR-based, 400 Marks)"},
                        {"title": "Document Verification & Physical Standard Test (DV/PST)"},
                        {"title": "Physical Efficiency Test (PET - Running)"},
                        {"title": "Medical Examination"},
                        {"title": "Final Merit List"},
                    ]
                },
            ),
            (
                "important_links",
                "important_links",
                "महत्वपूर्ण लिंक",
                "Important Links",
                {
                    "links": [
                        {"label": "ऑनलाइन आवेदन (OTR Portal)", "url": "https://apply.upprpb.in"},
                        {"label": "आधिकारिक वेबसाइट (UPPRPB)", "url": "https://uppbpb.gov.in"},
                    ]
                },
                {
                    "links": [
                        {"label": "Apply Online (OTR Portal)", "url": "https://apply.upprpb.in"},
                        {"label": "Official Website (UPPRPB)", "url": "https://uppbpb.gov.in"},
                    ]
                },
            ),
            (
                "disclaimer",
                "alert_notice",
                "अस्वीकरण",
                "Disclaimer",
                {
                    "variant": "info",
                    "text": (
                        "यह एक स्वतंत्र सूचना पोर्टल है। आवेदन करने से पहले UPPRPB की आधिकारिक "
                        "वेबसाइट uppbpb.gov.in पर अधिसूचना अवश्य सत्यापित करें।"
                    ),
                },
                {
                    "variant": "info",
                    "text": (
                        "This is an independent information portal. Please verify the official "
                        "notification at uppbpb.gov.in before applying."
                    ),
                },
            ),
        ]

        for idx, (key, stype, t_hi, t_en, p_hi, p_en) in enumerate(sections):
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
        created_content = True

    created_job = False
    existing_job = (await db.execute(select(Job).where(Job.slug == SLUG))).scalar_one_or_none()
    if existing_job is None:
        job = Job(
            slug=SLUG,
            category_code="POLICE",
            job_status="APPLICATION_OPEN",
            total_vacancies=1668,
            employment_type="PERMANENT",
            qualification="Bachelor's Degree (Graduation)",
            state="Uttar Pradesh",
            notification_date=date(2026, 12, 4),
            application_start_date=date(2026, 12, 5),
            application_end_date=date(2027, 1, 4),
            minimum_age=21,
            maximum_age=28,
            official_notification_url="https://uppbpb.gov.in",
            official_website_url="https://uppbpb.gov.in",
            apply_online_url="https://apply.upprpb.in",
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
                    title="यूपी पुलिस SI भर्ती 2027 (1,668 पद)",
                    short_description="UPPRPB द्वारा 1,668 सब इंस्पेक्टर एवं प्लाटून कमांडर पदों के लिए भर्ती।",
                    seo_title="UP Police SI Recruitment 2027 (1,668 Posts)",
                    seo_description="UP Police SI 2027 आवेदन 5 दिसंबर 2026 से 4 जनवरी 2027 तक।",
                ),
                JobTranslation(
                    job_id=job.id,
                    language="en",
                    title="UP Police SI Recruitment 2027 (1,668 Posts)",
                    short_description=(
                        "UPPRPB Sub-Inspector and Platoon Commander Recruitment "
                        "for 1,668 vacancies."
                    ),
                    seo_title="UP Police SI Recruitment 2027 (1,668 Posts)",
                    seo_description=(
                        "UP Police SI 2027: Apply online from Dec 5, 2026 to Jan 4, 2027."
                    ),
                ),
            ]
        )
        db.add_all(
            [
                JobFee(
                    job_id=job.id, category_name="General / EWS / OBC", amount=Decimal("500.00")
                ),
                JobFee(job_id=job.id, category_name="SC / ST / Female", amount=Decimal("400.00")),
            ]
        )
        db.add_all(
            [
                JobVacancy(
                    job_id=job.id, post_name="Sub-Inspector (Civil Police)", vacancy_count=115
                ),
                JobVacancy(
                    job_id=job.id,
                    post_name="Platoon Commander (PAC) / SI Armed Police",
                    vacancy_count=1513,
                ),
                JobVacancy(
                    job_id=job.id, post_name="Platoon Commander / SI (SSF)", vacancy_count=40
                ),
            ]
        )
        created_job = True

    await db.commit()
    return created_content, created_job


async def _main() -> None:
    async with AsyncSessionFactory() as db:
        c, j = await seed_up_police_si(db)
    print(f"UP Police SI 2027 seeded -> dynamic_content={c}, jobs={j}")


if __name__ == "__main__":
    asyncio.run(_main())
