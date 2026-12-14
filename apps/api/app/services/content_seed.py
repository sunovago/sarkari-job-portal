import asyncio
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.content import (
    ContentEntry,
    ContentSection,
    ContentSectionPreset,
    ContentTemplate,
    ContentTranslation,
    ContentType,
)

_SEED_LOCK = asyncio.Lock()

DEFAULT_CONTENT_TYPES: list[dict[str, object]] = [
    {
        "code": "recruitment",
        "slug": "recruitment",
        "name_hi": "भर्ती (Recruitment)",
        "name_en": "Recruitment",
        "description_hi": "सरकारी नौकरी एवं भर्ती अधिसूचनाएं",
        "description_en": "Government job and recruitment notifications",
        "route_prefix": "",
        "display_order": 1,
    },
    {
        "code": "result",
        "slug": "result",
        "name_hi": "परीक्षा परिणाम (Result)",
        "name_en": "Result",
        "description_hi": "परीक्षा परिणाम, मेरिट लिस्ट एवं कट-ऑफ",
        "description_en": "Examination results, merit lists, and cut-off marks",
        "route_prefix": "result",
        "display_order": 2,
    },
    {
        "code": "admit_card",
        "slug": "admit-card",
        "name_hi": "प्रवेश पत्र (Admit Card)",
        "name_en": "Admit Card",
        "description_hi": "परीक्षा प्रवेश पत्र एवं सिटी स्लिप",
        "description_en": "Examination admit cards and exam city slips",
        "route_prefix": "admit-card",
        "display_order": 3,
    },
    {
        "code": "answer_key",
        "slug": "answer-key",
        "name_hi": "उत्तर कुंजी (Answer Key)",
        "name_en": "Answer Key",
        "description_hi": "अनंतिम एवं अंतिम उत्तर कुंजी",
        "description_en": "Provisional and final answer keys",
        "route_prefix": "answer-key",
        "display_order": 4,
    },
    {
        "code": "syllabus",
        "slug": "syllabus",
        "name_hi": "पाठ्यक्रम (Syllabus)",
        "name_en": "Syllabus",
        "description_hi": "परीक्षा पाठ्यक्रम एवं पैटर्न",
        "description_en": "Examination syllabus and pattern",
        "route_prefix": "syllabus",
        "display_order": 5,
    },
    {
        "code": "admission",
        "slug": "admission",
        "name_hi": "प्रवेश (Admission)",
        "name_en": "Admission",
        "description_hi": "विश्वविद्यालय एवं प्रवेश परीक्षा आवेदन",
        "description_en": "University and entrance admission notifications",
        "route_prefix": "admission",
        "display_order": 6,
    },
    {
        "code": "scholarship",
        "slug": "scholarship",
        "name_hi": "छात्रवृत्ति (Scholarship)",
        "name_en": "Scholarship",
        "description_hi": "छात्रवृत्ति योजनाएं एवं आवेदन",
        "description_en": "Scholarship schemes and applications",
        "route_prefix": "scholarship",
        "display_order": 7,
    },
    {
        "code": "exam_notification",
        "slug": "exam-notification",
        "name_hi": "परीक्षा सूचना (Exam Notification)",
        "name_en": "Exam Notification",
        "description_hi": "महत्वपूर्ण परीक्षा तिथियां एवं नोटिस",
        "description_en": "Examination notices and schedules",
        "route_prefix": "exam-notification",
        "display_order": 8,
    },
    {
        "code": "general_information",
        "slug": "general-information",
        "name_hi": "सामान्य जानकारी (General Info)",
        "name_en": "General Information",
        "description_hi": "मार्गदर्शिका एवं सामान्य सूचना पृष्ठ",
        "description_en": "Guides and general information pages",
        "route_prefix": "",
        "display_order": 9,
    },
]


def _sec(key: str, stype: str, hi: str, en: str) -> dict[str, object]:
    return {
        "section_key": key,
        "section_type": stype,
        "title_hi": hi,
        "title_en": en,
        "is_enabled": True,
        "payload_hi": {},
        "payload_en": {},
    }


DEFAULT_TEMPLATES: list[dict[str, object]] = [
    {
        "code": "police-recruitment",
        "content_type_code": "recruitment",
        "name_hi": "पुलिस भर्ती टेम्पलेट",
        "name_en": "Police Recruitment Template",
        "default_sections": [
            _sec("overview", "rich_text", "भर्ती अवलोकन", "Recruitment Overview"),
            _sec("important_dates", "date_table", "महत्वपूर्ण तिथियां", "Important Dates"),
            _sec("application_fee", "fee_table", "आवेदन शुल्क", "Application Fee"),
            _sec("age_limit", "table", "आयु सीमा एवं छूट", "Age Limit & Relaxation"),
            _sec("vacancy_details", "vacancy_table", "पदवार एवं श्रेणीवार रिक्तियां", "Vacancy Details"),
            _sec(
                "physical_eligibility", "table", "शारीरिक पात्रता (PET/PST)", "Physical Eligibility"
            ),
            _sec("selection_process", "timeline", "चयन प्रक्रिया", "Selection Process"),
            _sec("important_links", "important_links", "महत्वपूर्ण लिंक", "Important Links"),
            _sec("faqs", "faq", "अक्सर पूछे जाने वाले प्रश्न", "Frequently Asked Questions"),
            _sec("disclaimer", "alert_notice", "अस्वीकरण", "Disclaimer"),
        ],
    },
    {
        "code": "ssc-recruitment",
        "content_type_code": "recruitment",
        "name_hi": "SSC भर्ती टेम्पलेट",
        "name_en": "SSC Recruitment Template",
        "default_sections": [
            _sec("overview", "rich_text", "भर्ती अवलोकन", "Recruitment Overview"),
            _sec("important_dates", "date_table", "महत्वपूर्ण तिथियां", "Important Dates"),
            _sec("application_fee", "fee_table", "आवेदन शुल्क", "Application Fee"),
            _sec(
                "qualification", "qualification_table", "शैक्षणिक योग्यता", "Educational Qualification"
            ),
            _sec("vacancy_details", "vacancy_table", "रिक्ति विवरण", "Vacancy Details"),
            _sec("exam_pattern", "table", "परीक्षा पैटर्न (Tier I / II)", "Examination Pattern"),
            _sec("important_links", "important_links", "महत्वपूर्ण लिंक", "Important Links"),
            _sec("faqs", "faq", "सामान्य प्रश्न", "Frequently Asked Questions"),
        ],
    },
    {
        "code": "railway-recruitment",
        "content_type_code": "recruitment",
        "name_hi": "रेलवे भर्ती टेम्पलेट",
        "name_en": "Railway Recruitment Template",
        "default_sections": [
            _sec("overview", "rich_text", "भर्ती अवलोकन", "Recruitment Overview"),
            _sec("important_dates", "date_table", "महत्वपूर्ण तिथियां", "Important Dates"),
            _sec("application_fee", "fee_table", "आवेदन शुल्क एवं रिफंड", "Application Fee & Refund"),
            _sec("vacancy_details", "vacancy_table", "जोनवार रिक्तियां", "Zone-wise Vacancy Details"),
            _sec("selection_process", "timeline", "चयन प्रक्रिया (CBT / PET)", "Selection Process"),
            _sec("important_links", "important_links", "महत्वपूर्ण लिंक", "Important Links"),
        ],
    },
    {
        "code": "banking-recruitment",
        "content_type_code": "recruitment",
        "name_hi": "बैंकिंग भर्ती टेम्पलेट",
        "name_en": "Banking Recruitment Template",
        "default_sections": [
            _sec("overview", "rich_text", "भर्ती अवलोकन", "Recruitment Overview"),
            _sec("important_dates", "date_table", "महत्वपूर्ण तिथियां", "Important Dates"),
            _sec("application_fee", "fee_table", "आवेदन शुल्क", "Application Fee"),
            _sec(
                "qualification", "qualification_table", "शैक्षणिक योग्यता", "Educational Qualification"
            ),
            _sec("vacancy_details", "vacancy_table", "बैंक एवं श्रेणीवार रिक्तियां", "Vacancy Details"),
            _sec("salary", "table", "वेतनमान एवं भत्ते", "Salary and Pay Scale"),
            _sec("important_links", "important_links", "महत्वपूर्ण लिंक", "Important Links"),
        ],
    },
    {
        "code": "teaching-recruitment",
        "content_type_code": "recruitment",
        "name_hi": "शिक्षक भर्ती टेम्पलेट",
        "name_en": "Teaching Recruitment Template",
        "default_sections": [
            _sec("overview", "rich_text", "भर्ती अवलोकन", "Recruitment Overview"),
            _sec("important_dates", "date_table", "महत्वपूर्ण तिथियां", "Important Dates"),
            _sec("qualification", "qualification_table", "योग्यता (TET/CTET/B.Ed)", "Qualification"),
            _sec("vacancy_details", "vacancy_table", "विषयवार रिक्तियां", "Subject-wise Vacancies"),
            _sec("important_links", "important_links", "महत्वपूर्ण लिंक", "Important Links"),
        ],
    },
    {
        "code": "defence-recruitment",
        "content_type_code": "recruitment",
        "name_hi": "रक्षा भर्ती टेम्पलेट",
        "name_en": "Defence Recruitment Template",
        "default_sections": [
            _sec("overview", "rich_text", "भर्ती अवलोकन", "Recruitment Overview"),
            _sec("important_dates", "date_table", "महत्वपूर्ण तिथियां", "Important Dates"),
            _sec("physical_eligibility", "table", "शारीरिक मानक", "Physical Standards"),
            _sec("selection_process", "timeline", "चयन प्रक्रिया", "Selection Process"),
            _sec("important_links", "important_links", "महत्वपूर्ण लिंक", "Important Links"),
        ],
    },
    {
        "code": "general-recruitment",
        "content_type_code": "recruitment",
        "name_hi": "सामान्य भर्ती टेम्पलेट",
        "name_en": "General Recruitment Template",
        "default_sections": [
            _sec("overview", "rich_text", "भर्ती अवलोकन", "Recruitment Overview"),
            _sec("important_dates", "date_table", "महत्वपूर्ण तिथियां", "Important Dates"),
            _sec("application_fee", "fee_table", "आवेदन शुल्क", "Application Fee"),
            _sec("vacancy_details", "vacancy_table", "रिक्ति विवरण", "Vacancy Details"),
            _sec("important_links", "important_links", "महत्वपूर्ण लिंक", "Important Links"),
        ],
    },
    {
        "code": "result-details",
        "content_type_code": "result",
        "name_hi": "परिणाम विवरण टेम्पलेट",
        "name_en": "Result Details Template",
        "default_sections": [
            _sec("overview", "rich_text", "परिणाम सारांश", "Result Summary"),
            _sec("important_dates", "date_table", "महत्वपूर्ण तिथियां", "Important Dates"),
            _sec("cutoff", "table", "श्रेणीवार कट-ऑफ अंक", "Category-wise Cut-off Marks"),
            _sec("instructions", "ordered_list", "परिणाम कैसे जांचें", "How to Check Result"),
            _sec(
                "important_links", "important_links", "आधिकारिक परिणाम लिंक", "Official Result Links"
            ),
        ],
    },
    {
        "code": "admit-card-details",
        "content_type_code": "admit_card",
        "name_hi": "प्रवेश पत्र विवरण टेम्पलेट",
        "name_en": "Admit Card Details Template",
        "default_sections": [
            _sec("overview", "rich_text", "प्रवेश पत्र विवरण", "Admit Card Overview"),
            _sec(
                "important_dates",
                "date_table",
                "परीक्षा एवं एडमिट कार्ड तिथियां",
                "Exam & Release Dates",
            ),
            _sec("instructions", "ordered_list", "डाउनलोड करने के निर्देश", "Download Instructions"),
            _sec("important_links", "important_links", "डाउनलोड लिंक", "Official Download Links"),
        ],
    },
    {
        "code": "answer-key-details",
        "content_type_code": "answer_key",
        "name_hi": "उत्तर कुंजी विवरण टेम्पलेट",
        "name_en": "Answer Key Details Template",
        "default_sections": [
            _sec("overview", "rich_text", "उत्तर कुंजी विवरण", "Answer Key Overview"),
            _sec(
                "important_dates", "date_table", "आपत्ति एवं जारी तिथियां", "Objection & Release Dates"
            ),
            _sec("instructions", "ordered_list", "आपत्ति दर्ज करने के निर्देश", "Objection Instructions"),
            _sec("important_links", "important_links", "आधिकारिक लिंक", "Official Links"),
        ],
    },
    {
        "code": "admission-details",
        "content_type_code": "admission",
        "name_hi": "प्रवेश विवरण टेम्पलेट",
        "name_en": "Admission Details Template",
        "default_sections": [
            _sec("overview", "rich_text", "प्रवेश अवलोकन", "Admission Overview"),
            _sec(
                "important_dates",
                "date_table",
                "आवेदन एवं काउंसलिंग तिथियां",
                "Application & Counseling Dates",
            ),
            _sec("courses", "qualification_table", "पाठ्यक्रम एवं पात्रता", "Courses & Eligibility"),
            _sec("application_fee", "fee_table", "प्रवेश शुल्क", "Application Fee"),
            _sec("important_links", "important_links", "महत्वपूर्ण लिंक", "Important Links"),
        ],
    },
]

DEFAULT_SECTION_PRESETS: list[dict[str, object]] = [
    {
        "code": "standard-disclaimer",
        "section_type": "alert_notice",
        "title_hi": "महत्वपूर्ण अस्वीकरण",
        "title_en": "Important Disclaimer",
        "default_payload_hi": {
            "variant": "info",
            "text": "यह एक स्वतंत्र सूचना पोर्टल है। आवेदन करने से पहले आधिकारिक अधिसूचना अवश्य पढ़ें।",
        },
        "default_payload_en": {
            "variant": "info",
            "text": (
                "This is an independent information portal. "
                "Please verify the official notification before applying."
            ),
        },
    },
    {
        "code": "required-documents",
        "section_type": "unordered_list",
        "title_hi": "आवश्यक दस्तावेज़",
        "title_en": "Required Documents",
        "default_payload_hi": {
            "items": ["पासपोर्ट साइज फोटो", "हस्ताक्षर", "शैक्षणिक प्रमाण पत्र", "पहचान पत्र"],
        },
        "default_payload_en": {
            "items": [
                "Passport size photo",
                "Signature",
                "Educational certificates",
                "Photo ID proof",
            ],
        },
    },
]


async def ensure_default_content_metadata(db: AsyncSession) -> dict[str, ContentType]:
    """Idempotently seed canonical content types, templates, and section presets."""
    async with _SEED_LOCK:
        existing_types = {
            ct.code: ct for ct in (await db.execute(select(ContentType))).scalars().all()
        }
        created_any = False
        for item in DEFAULT_CONTENT_TYPES:
            code = str(item["code"])
            if code not in existing_types:
                ct = ContentType(**item)  # type: ignore[arg-type]
                db.add(ct)
                existing_types[code] = ct
                created_any = True
        if created_any:
            await db.flush()

        existing_templates = {
            t.code: t for t in (await db.execute(select(ContentTemplate))).scalars().all()
        }
        for tpl in DEFAULT_TEMPLATES:
            code = str(tpl["code"])
            if code not in existing_templates:
                ct = existing_types[str(tpl["content_type_code"])]
                db.add(
                    ContentTemplate(
                        code=code,
                        content_type_id=ct.id,
                        name_hi=str(tpl["name_hi"]),
                        name_en=str(tpl["name_en"]),
                        default_sections=list(tpl["default_sections"]),  # type: ignore[arg-type]
                        is_system=True,
                        is_active=True,
                    )
                )
                created_any = True

        existing_presets = {
            p.code: p for p in (await db.execute(select(ContentSectionPreset))).scalars().all()
        }
        for preset in DEFAULT_SECTION_PRESETS:
            code = str(preset["code"])
            if code not in existing_presets:
                db.add(ContentSectionPreset(**preset, is_active=True))  # type: ignore[arg-type]
                created_any = True

        if created_any:
            try:
                await db.commit()
            except IntegrityError:
                await db.rollback()
            existing_types = {
                ct.code: ct for ct in (await db.execute(select(ContentType))).scalars().all()
            }
        return existing_types


DEFAULT_LEGAL_PAGES: list[dict[str, object]] = [
    {
        "slug": "privacy-policy",
        "title_hi": "गोपनीयता नीति (Privacy Policy)",
        "title_en": "Privacy Policy",
        "short_hi": "उपयोगकर्ता डेटा सुरक्षा, कुकीज़ और विज्ञापन सहमति संबंधी नीति।",
        "short_en": "How we handle user privacy, analytics, cookies, and ad consent.",
        "text_hi": (
            "यह स्वतंत्र सूचना पोर्टल आपकी गोपनीयता का सम्मान करता है। हम बिना आवश्यक कारण के "
            "व्यक्तिगत डेटा एकत्र नहीं करते। विज्ञापन और विश्लेषण केवल सहमति सेटिंग्स के अनुसार चलते हैं।"
        ),
        "text_en": (
            "This independent information portal respects your privacy. We do not collect "
            "unnecessary personal data. Advertising and analytics operate according to your "
            "consent preferences."
        ),
    },
    {
        "slug": "terms-and-conditions",
        "title_hi": "नियम एवं शर्तें (Terms & Conditions)",
        "title_en": "Terms and Conditions",
        "short_hi": "पोर्टल के उपयोग से संबंधित नियम एवं शर्तें।",
        "short_en": "Terms governing the use of this information portal.",
        "text_hi": (
            "इस पोर्टल पर दी गई सभी जानकारी केवल शैक्षणिक एवं सूचनात्मक उद्देश्य के लिए है। "
            "किसी भी भर्ती या परीक्षा के लिए आवेदन करने से पहले आधिकारिक वेबसाइट की पुष्टि अनिवार्य है।"
        ),
        "text_en": (
            "All information published on this portal is for informational purposes only. "
            "Users must verify all dates, fees, and eligibility on official government websites "
            "before applying."
        ),
    },
    {
        "slug": "disclaimer",
        "title_hi": "अस्वीकरण (Disclaimer)",
        "title_en": "Disclaimer",
        "short_hi": "स्वतंत्र सूचना पोर्टल अस्वीकरण एवं आधिकारिक स्रोत सत्यापन सूचना।",
        "short_en": "Independent portal disclaimer and official source verification notice.",
        "text_hi": (
            "यह एक स्वतंत्र निजी सूचना पोर्टल है और किसी भी सरकारी मंत्रालय, विभाग या भर्ती बोर्ड "
            "से संबद्ध नहीं है। सभी जानकारी आधिकारिक अधिसूचनाओं से संकलित की जाती है।"
        ),
        "text_en": (
            "This is an independent private information portal and is not affiliated with any "
            "government ministry, department, or recruitment board. Always verify details on the "
            "official recruitment portal."
        ),
    },
    {
        "slug": "cookie-policy",
        "title_hi": "कुकी नीति (Cookie Policy)",
        "title_en": "Cookie Policy",
        "short_hi": "आवश्यक, प्राथमिकता और विज्ञापन कुकीज़ के उपयोग की जानकारी।",
        "short_en": "Details about essential, preference, and advertising cookies.",
        "text_hi": (
            "हम भाषा चयन, थीम प्राथमिकता और सुरक्षित एडमिन सत्र के लिए आवश्यक कुकीज़ का उपयोग "
            "करते हैं। विज्ञापन कुकीज़ आपकी सहमति के बाद ही सक्रिय होती हैं।"
        ),
        "text_en": (
            "We use essential cookies for language selection, theme preferences, and secure "
            "sessions. Advertising cookies are activated only when consent is granted."
        ),
    },
    {
        "slug": "about-us",
        "title_hi": "हमारे बारे में (About Us)",
        "title_en": "About Us",
        "short_hi": "हमारे द्विभाषी सरकारी नौकरी एवं परीक्षा सूचना पोर्टल के बारे में।",
        "short_en": "About our bilingual government jobs and examination information portal.",
        "text_hi": (
            "हमारा उद्देश्य छात्रों और नौकरी के इच्छुक उम्मीदवारों को हिन्दी और अंग्रेजी में "
            "सरकारी भर्तियों, परिणामों, प्रवेश पत्रों और उत्तर कुंजियों की सटीक जानकारी प्रदान करना है।"
        ),
        "text_en": (
            "Our mission is to provide aspirants with clear, accurate, bilingual (Hindi & "
            "English) updates on government recruitments, results, admit cards, and answer keys."
        ),
    },
    {
        "slug": "contact-us",
        "title_hi": "संपर्क करें (Contact Us)",
        "title_en": "Contact Us",
        "short_hi": "सुधार सूचना, सुझाव या सहायता के लिए संपर्क विवरण।",
        "short_en": "Contact details for corrections, feedback, and portal support.",
        "text_hi": (
            "किसी भी सामग्री में सुधार या सुझाव के लिए आप हमारे आधिकारिक ईमेल पते पर संपर्क कर "
            "सकते हैं। हमारी संपादकीय टीम आधिकारिक स्रोत से पुष्टि के बाद सुधार प्रकाशित करती है।"
        ),
        "text_en": (
            "For content corrections, feedback, or general inquiries, please reach out via our "
            "official contact email listed in the footer. Verified corrections are updated "
            "promptly."
        ),
    },
]


async def ensure_default_legal_pages(db: AsyncSession) -> int:
    """Idempotently seed standard bilingual legal & info CMS pages as published content."""
    types = await ensure_default_content_metadata(db)
    info_type = types["general_information"]
    existing_slugs = set(
        (
            await db.execute(
                select(ContentEntry.slug).where(
                    ContentEntry.slug.in_([str(p["slug"]) for p in DEFAULT_LEGAL_PAGES])
                )
            )
        )
        .scalars()
        .all()
    )
    created = 0
    now = datetime.now(UTC)
    for page in DEFAULT_LEGAL_PAGES:
        slug = str(page["slug"])
        if slug in existing_slugs:
            continue
        entry = ContentEntry(
            content_type_id=info_type.id,
            slug=slug,
            publication_status="PUBLISHED",
            published_at=now,
            category_code="OTHER",
            last_verified_at=now,
        )
        db.add(entry)
        await db.flush()
        db.add_all(
            [
                ContentTranslation(
                    content_entry_id=entry.id,
                    language="hi",
                    title=str(page["title_hi"]),
                    short_description=str(page["short_hi"]),
                    seo_title=str(page["title_hi"]),
                    seo_description=str(page["short_hi"]),
                    is_verified=True,
                    is_published=True,
                    completeness_score=100,
                ),
                ContentTranslation(
                    content_entry_id=entry.id,
                    language="en",
                    title=str(page["title_en"]),
                    short_description=str(page["short_en"]),
                    seo_title=str(page["title_en"]),
                    seo_description=str(page["short_en"]),
                    is_verified=True,
                    is_published=True,
                    completeness_score=100,
                ),
            ]
        )
        db.add(
            ContentSection(
                content_entry_id=entry.id,
                section_key="overview",
                section_type="rich_text",
                title_hi=str(page["title_hi"]),
                title_en=str(page["title_en"]),
                is_enabled=True,
                sort_order=0,
                payload_hi={"text": str(page["text_hi"])},
                payload_en={"text": str(page["text_en"])},
            )
        )
        created += 1
    if created > 0:
        await db.commit()
    return created


async def _seed_cli() -> None:
    from app.db.session import AsyncSessionFactory

    async with AsyncSessionFactory() as db:
        count = await ensure_default_legal_pages(db)
    print(f"Seeded {count} default legal/info pages.")


if __name__ == "__main__":
    asyncio.run(_seed_cli())
