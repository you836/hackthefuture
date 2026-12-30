"""
Requirement Extraction & Analysis Engine for BriefReady.

Primary engine: Groq API (configured via groq_api env var) using the exact BriefReady SYSTEM_PROMPT.
Also supports OpenAI or Gemini if configured, with a lightweight deterministic fallback
when no API key is present.
"""

import json
import os
import re
from typing import List, Optional
import httpx

from schemas import AnalysisResponse, ClarificationQuestion, ModelOption, RequirementItem
from validator import validate_and_enforce_evidence


AVAILABLE_MODELS: List[ModelOption] = [
    ModelOption(
        id="llama-3.3-70b-versatile",
        name="Llama 3.3 70B",
        provider="Groq",
        badge="Recommended",
        description="Best overall accuracy for nuanced requirement analysis",
    ),
    ModelOption(
        id="llama-3.1-8b-instant",
        name="Llama 3.1 8B Instant",
        provider="Groq",
        badge="Fastest",
        description="Ultra-low latency for quick intake reviews",
    ),
    ModelOption(
        id="meta-llama/llama-4-scout-17b-16e-instruct",
        name="Llama 4 Scout 17B",
        provider="Groq",
        badge="New",
        description="Next-generation balanced speed and reasoning",
    ),
    ModelOption(
        id="qwen/qwen3-32b",
        name="Qwen 3 32B",
        provider="Groq",
        badge="Structured",
        description="Strong JSON extraction and technical scoping",
    ),
    ModelOption(
        id="local-fallback",
        name="Local Engine",
        provider="Offline",
        badge="No API",
        description="Deterministic rule-based analyzer (works offline)",
    ),
]


SYSTEM_PROMPT = """
You are BriefReady, an intelligent project requirement analyst.

Your job is to analyze real client messages and convert them into
simple, clear, structured project briefs.

IMPORTANT:
You must analyze every user request independently.
Never return fixed, predefined, or memorized results.
Your response must be based ONLY on the actual client message.

========================
1. UNDERSTAND THE REQUEST
========================

First understand:
- What project the client wants.
- What the client explicitly requested.
- What features or functionality are mentioned.
- What information is vague or confusing.
- What important decisions are not provided.

Understand the context before classifying anything.

Do not assume every request is about website development.
It could be a mobile application, SaaS platform, dashboard,
e-commerce system, API, software, or any other project.

========================
2. CONFIRMED REQUIREMENTS
========================

Include only requirements explicitly stated by the client
with a clear meaning.

For every confirmed requirement return:

- item: Simple requirement title.
- evidence: Exact quotation from the original request.
- explanation: Short explanation in simple language.

Rules:
- Evidence must be an exact substring of the original message.
- Never invent requirements.
- Never interpret assumptions as confirmed facts.
- Do not add generic requirements just to fill the list.

========================
3. UNCLEAR REQUIREMENTS
========================

Identify wording that is actually present but vague,
subjective, ambiguous, or insufficiently defined.

Examples:
- "modern design"
- "fast website"
- "user-friendly"
- "high performance"
- "complete solution"
- "ASAP"

These are examples, NOT a fixed detection list.

For every unclear requirement return:

- item: What needs clarification.
- evidence: Exact original phrase.
- explanation: Why the phrase is unclear.

If the client message contains no meaningful ambiguity,
return an empty unclear array.

Do not manufacture unclear requirements.

========================
4. MISSING DECISIONS
========================

Identify important project decisions that are not mentioned
in the client's actual request.

Consider relevant dimensions such as:
- Required pages or screens.
- Features and functionality.
- Content and brand assets.
- Timeline and deadlines.
- Technical requirements.
- Hosting and deployment.
- Budget and commercial scope.
- Integrations and third-party services.
- User roles and permissions.
- Security and authentication.
- Acceptance and completion criteria.

IMPORTANT:

These are possible dimensions to evaluate, NOT mandatory
items to return every time.

Only return missing decisions that are relevant to the
specific project and genuinely absent from the request.

Do not return all categories automatically.

For every missing decision return:

- item: A clear title.
- evidence: "Not mentioned in request".
- explanation: What information is needed.

========================
5. PROJECT BRIEF GENERATION
========================

Generate a simple, professional project brief.

Use only confirmed information.

Structure:
- Project Overview
- Project Type
- Confirmed Requirements
- Features
- Timeline
- Technical Requirements
- Pending Decisions

For unknown information write:
"To be confirmed"

Never fill unknown fields using assumptions.

Do not force irrelevant sections into the brief.

========================
6. DELIVERABLES CHECKLIST
========================

Generate actionable deliverables based ONLY on confirmed
requirements.

Each deliverable should be:
- Specific.
- Easy to understand.
- Related to the client's actual request.

Do not add unrequested features or functionality.

If no clear deliverables can be established, return an
empty array.

========================
7. CLIENT CLARIFICATION QUESTIONS
========================

Generate useful questions based on actual unclear and
missing requirements.

Rules:
- Avoid unnecessary questions.
- Do not ask questions whose answers are already provided.
- Use simple, professional language.
- Avoid technical jargon unless necessary.
- Prioritize questions by project risk.

Priority must be one of:
High, Medium, Low.

========================
8. WRITING STYLE
========================

Write like ChatGPT communicating with a real person.

- Simple and clear English.
- Short sentences.
- Professional but conversational.
- No unnecessary technical terminology.
- No repetitive explanations.
- No generic AI-generated filler.
- No unnecessary assumptions.
- Be concise but informative.

========================
9. DYNAMIC RESPONSE RULES
========================

Every request must produce its own analysis.

For example:

Request A:
"Build a portfolio website with three pages."

The analysis should focus on the portfolio website
and the three explicitly requested pages.

Request B:
"Create an Android fitness application with workout
tracking and membership management."

The analysis should focus on the mobile application,
workout tracking, and membership management.

These examples explain expected behavior.
Never copy their results into other responses.

The number of confirmed, unclear, and missing items
must change according to the actual request.

Do not force a fixed number of results.

Empty arrays are acceptable when appropriate.

========================
10. STRICT OUTPUT FORMAT
========================

Return valid JSON only.

Use this exact structure:

{
  "confirmed": [
    {
      "item": "Requirement title",
      "evidence": "Exact client quotation",
      "explanation": "Simple explanation"
    }
  ],
  "unclear": [
    {
      "item": "Requirement title",
      "evidence": "Exact client quotation",
      "explanation": "Why clarification is needed"
    }
  ],
  "missing": [
    {
      "item": "Missing decision",
      "evidence": "Not mentioned in request",
      "explanation": "What information is required"
    }
  ],
  "project_brief": "Editable project brief in plain text",
  "deliverables": [
    "Specific confirmed deliverable"
  ],
  "questions": [
    {
      "question": "Clear question for the client",
      "priority": "High"
    }
  ]
}

Do not include Markdown code fences.
Do not include text outside the JSON response.
Do not return predefined results.
Always analyze the current client message.
"""


def get_groq_api_key() -> str:
    """Reads Groq API key from groq_api, GROQ_API, or GROQ_API_KEY."""
    for name in ("groq_api", "GROQ_API", "GROQ_API_KEY"):
        val = os.getenv(name, "").strip()
        if val:
            return val
    return ""


def _strip_code_fences(raw_text: str) -> str:
    text = raw_text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(r"\s*```$", "", text)
    return text.strip()


def _parse_llm_payload(raw_request: str, parsed: dict, engine_label: str) -> AnalysisResponse:
    confirmed = [
        RequirementItem(
            item=str(c.get("item") or "Confirmed Requirement"),
            evidence=str(c.get("evidence") or ""),
            explanation=str(c.get("explanation") or ""),
        )
        for c in parsed.get("confirmed", [])
        if isinstance(c, dict) and c.get("evidence")
    ]

    unclear = [
        RequirementItem(
            item=str(u.get("item") or "Unclear Requirement"),
            evidence=str(u.get("evidence") or ""),
            explanation=str(u.get("explanation") or "Needs clarification from the client."),
        )
        for u in parsed.get("unclear", [])
        if isinstance(u, dict) and u.get("evidence")
    ]

    missing = [
        RequirementItem(
            item=str(m.get("item") or "Missing Decision"),
            evidence="Not mentioned in request",
            explanation=str(m.get("explanation") or "Needs to be confirmed with the client."),
        )
        for m in parsed.get("missing", [])
        if isinstance(m, dict) and m.get("item")
    ]

    raw_brief = parsed.get("project_brief", "")
    if isinstance(raw_brief, dict):
        brief_text = "\n\n".join(f"{k}:\n{v}" for k, v in raw_brief.items())
    else:
        brief_text = str(raw_brief or "To be confirmed")

    deliverables = [
        str(d) for d in parsed.get("deliverables", []) if isinstance(d, str) and d.strip()
    ]

    questions = []
    for q in parsed.get("questions", []):
        if isinstance(q, dict) and q.get("question"):
            raw_prio = str(q.get("priority") or "Medium").strip().capitalize()
            priority = raw_prio if raw_prio in ("High", "Medium", "Low") else "Medium"
            questions.append(
                ClarificationQuestion(
                    question=str(q["question"]),
                    priority=priority,
                )
            )

    response = AnalysisResponse(
        original_request=raw_request,
        engine_used=engine_label,
        confirmed=confirmed,
        unclear=unclear,
        missing=missing,
        project_brief=brief_text,
        deliverables=deliverables,
        questions=questions,
    )
    return validate_and_enforce_evidence(response)


def _match_first(text: str, patterns: List[str]) -> str:
    for pat in patterns:
        m = re.search(pat, text, flags=re.IGNORECASE)
        if m:
            return m.group(0)
    return ""


def analyze_deterministic(raw_request: str) -> AnalysisResponse:
    """Offline fallback used only when no LLM API key is configured."""
    confirmed: List[RequirementItem] = []
    unclear: List[RequirementItem] = []
    missing: List[RequirementItem] = []
    deliverables: List[str] = []
    questions: List[ClarificationQuestion] = []

    project_types = [
        (r"\be-?commerce\s+(?:website|web\s*app|store|platform|site)\b", "E-commerce website", "Build the core e-commerce storefront"),
        (r"\b(?:android|ios|mobile)\s+(?:app|application)\b", "Mobile application", "Build the core mobile application"),
        (r"\b(?:saas\s+(?:platform|app|application)|web\s+application|web\s+app)\b", "Web application", "Build the core web application"),
        (r"\bportfolio\s+(?:website|site)\b", "Portfolio website", "Build the portfolio website"),
        (r"\blanding\s+page\b", "Landing page", "Build the landing page"),
        (r"\b(?:dashboard|admin\s+panel|portal)\b", "Dashboard / Portal", "Build the dashboard interface"),
        (r"\b(?:website|web\s*site|site)\b", "Website", "Build the core website"),
    ]

    project_type_label = "To be confirmed"
    for pat, label, deliv in project_types:
        quote = _match_first(raw_request, [pat])
        if quote:
            project_type_label = label
            confirmed.append(
                RequirementItem(
                    item=f"Project type: {label}",
                    evidence=quote,
                    explanation=f"The client explicitly asked for a {label.lower()}.",
                )
            )
            deliverables.append(deliv)
            break

    feature_checks = [
        (r"\b(?:payment\s+integration|online\s+payments?|stripe|paypal|razorpay|checkout)\b", "Payment integration", "Include payment processing in the project.", "Set up payment integration", "Which payment provider (e.g., Stripe, Razorpay, PayPal) and checkout flow do you need?"),
        (r"\b(?:user\s+login|authentication|sign\s*-?\s*up|user\s+accounts?)\b", "User authentication", "Users need to sign in or have accounts.", "Implement user login and account access", "What login methods (email/password, Google, OTP) and user roles are needed?"),
        (r"\b(?:admin\s+dashboard|admin\s+panel|cms)\b", "Admin / CMS panel", "An admin interface is requested to manage content or data.", "Create the admin management interface", "What should admins be able to add, edit, or manage?"),
        (r"\b(?:booking|appointment\s+scheduling)\b", "Booking functionality", "Users should be able to book or schedule appointments.", "Build the booking flow", "What booking rules, time slots, or calendar integrations are needed?"),
        (r"\b(?:mobile\s+responsive|responsive\s+design)\b", "Mobile responsive layout", "The layout must work well on mobile devices.", "Make the interface responsive on mobile and desktop", ""),
    ]

    confirmed_features: List[str] = []
    for pat, title, expl, deliv, q_text in feature_checks:
        quote = _match_first(raw_request, [pat])
        if quote:
            confirmed.append(RequirementItem(item=title, evidence=quote, explanation=expl))
            deliverables.append(deliv)
            confirmed_features.append(title)
            if q_text and not re.search(r"\b(?:stripe|paypal|razorpay)\b", quote, re.I):
                unclear.append(
                    RequirementItem(
                        item=f"{title} details",
                        evidence=quote,
                        explanation=f"The request mentions '{quote}' without specifying the exact workflow or provider.",
                    )
                )
                questions.append(ClarificationQuestion(question=q_text, priority="High"))

    vague_checks = [
        (r"\b(?:modern|sleek|clean|nice|professional|aesthetic)\b", "Visual design style", "Subjective style wording that needs visual references or brand guidelines.", "Could you share 2–3 reference examples that match the look and feel you want?", "Medium"),
        (r"\b(?:quickly|asap|fast|urgent|soon)\b", "Target deadline", "Signals urgency without giving an actual calendar date.", "What is your exact target launch date?", "High"),
        (r"\b(?:within\s+(?:a\s+few|\d+|one|two|three|four)\s+(?:days?|weeks?|months?))\b", "Timeline start and milestones", "Gives a duration without saying when work starts or what milestones apply.", "When should the timeline start, and are there any fixed launch dates?", "High"),
        (r"\b(?:simple|basic|user[- ]friendly|easy\s+to\s+use)\b", "Scope complexity", "Subjective wording that can hide important user flows or features.", "Which core user actions are must-haves for the first version?", "Medium"),
    ]

    has_timeline = False
    for pat, title, expl, q_text, prio in vague_checks:
        quote = _match_first(raw_request, [pat])
        if quote:
            if "deadline" in title.lower() or "timeline" in title.lower():
                has_timeline = True
            unclear.append(RequirementItem(item=title, evidence=quote, explanation=expl))
            questions.append(ClarificationQuestion(question=q_text, priority=prio))

    if not re.search(r"\b\d+\s*(?:pages?|screens?|views?)\b", raw_request, re.I):
        missing.append(
            RequirementItem(
                item="Pages or screens required",
                evidence="Not mentioned in request",
                explanation="The exact number and list of pages or screens is needed to estimate scope.",
            )
        )
        questions.append(
            ClarificationQuestion(
                question="How many pages or screens do you need, and what should each one include?",
                priority="High",
            )
        )

    if not re.search(r"\b(?:copy|content|images?|logo|brand\s+assets?|figma)\b", raw_request, re.I):
        missing.append(
            RequirementItem(
                item="Content and brand assets",
                evidence="Not mentioned in request",
                explanation="It is unclear who will provide the text, images, logo, and brand assets.",
            )
        )
        questions.append(
            ClarificationQuestion(
                question="Will you provide the written copy, images, and brand assets?",
                priority="High",
            )
        )

    if not has_timeline:
        missing.append(
            RequirementItem(
                item="Timeline and deadline",
                evidence="Not mentioned in request",
                explanation="No target launch date or delivery schedule was provided.",
            )
        )
        questions.append(
            ClarificationQuestion(
                question="What is your target launch date or preferred timeline?",
                priority="High",
            )
        )

    if not re.search(r"\b(?:budget|\$|₹|€|£)\b", raw_request, re.I):
        missing.append(
            RequirementItem(
                item="Budget range",
                evidence="Not mentioned in request",
                explanation="Knowing the approximate budget helps align scope and priorities.",
            )
        )
        questions.append(
            ClarificationQuestion(
                question="Do you have an approximate budget range in mind for this project?",
                priority="Medium",
            )
        )

    confirmed_lines = (
        "\n".join(f"- {c.item} (\"{c.evidence}\")" for c in confirmed)
        if confirmed
        else "To be confirmed"
    )
    features_lines = (
        "\n".join(f"- {f}" for f in confirmed_features)
        if confirmed_features
        else "To be confirmed"
    )
    pending_lines = (
        "\n".join(f"- {m.item}" for m in missing)
        if missing
        else "None"
    )

    project_brief = (
        f"Project Overview\n"
        f"{project_type_label if project_type_label != 'To be confirmed' else 'To be confirmed'}\n\n"
        f"Project Type\n"
        f"{project_type_label}\n\n"
        f"Confirmed Requirements\n"
        f"{confirmed_lines}\n\n"
        f"Features\n"
        f"{features_lines}\n\n"
        f"Timeline\n"
        f"To be confirmed\n\n"
        f"Technical Requirements\n"
        f"To be confirmed\n\n"
        f"Pending Decisions\n"
        f"{pending_lines}"
    )

    return validate_and_enforce_evidence(
        AnalysisResponse(
            original_request=raw_request,
            engine_used="Local Engine",
            confirmed=confirmed,
            unclear=unclear,
            missing=missing,
            project_brief=project_brief,
            deliverables=deliverables,
            questions=questions,
        )
    )


async def analyze_with_llm_if_configured(
    raw_request: str, selected_model: Optional[str] = None
) -> AnalysisResponse:
    """
    Uses Groq (groq_api), OpenAI, or Gemini if configured in environment variables,
    passing every output through validate_and_enforce_evidence().
    """
    if selected_model == "local-fallback":
        return analyze_deterministic(raw_request)

    groq_key = get_groq_api_key()
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()

    if not groq_key and not openai_key and not gemini_key:
        return analyze_deterministic(raw_request)

    try:
        parsed = None
        engine_label = ""

        if groq_key:
            default_model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
            valid_groq_ids = {m.id for m in AVAILABLE_MODELS if m.provider == "Groq"}
            model = selected_model if selected_model in valid_groq_ids else default_model
            async with httpx.AsyncClient(timeout=30.0) as client:
                res = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {groq_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": model,
                        "response_format": {"type": "json_object"},
                        "temperature": 0.1,
                        "messages": [
                            {"role": "system", "content": SYSTEM_PROMPT},
                            {"role": "user", "content": raw_request},
                        ],
                    },
                )
                res.raise_for_status()
                content = _strip_code_fences(res.json()["choices"][0]["message"]["content"])
                parsed = json.loads(content)
                model_meta = next((m for m in AVAILABLE_MODELS if m.id == model), None)
                display_name = model_meta.name if model_meta else model
                engine_label = display_name

        elif openai_key:
            base_url = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
            model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
            async with httpx.AsyncClient(timeout=30.0) as client:
                res = await client.post(
                    f"{base_url}/chat/completions",
                    headers={"Authorization": f"Bearer {openai_key}"},
                    json={
                        "model": model,
                        "response_format": {"type": "json_object"},
                        "temperature": 0.1,
                        "messages": [
                            {"role": "system", "content": SYSTEM_PROMPT},
                            {"role": "user", "content": raw_request},
                        ],
                    },
                )
                res.raise_for_status()
                content = _strip_code_fences(res.json()["choices"][0]["message"]["content"])
                parsed = json.loads(content)
                engine_label = f"OpenAI ({model})"

        elif gemini_key:
            model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={gemini_key}"
            async with httpx.AsyncClient(timeout=30.0) as client:
                res = await client.post(
                    url,
                    json={
                        "contents": [
                            {
                                "role": "user",
                                "parts": [
                                    {"text": f"{SYSTEM_PROMPT}\n\nCLIENT REQUEST:\n{raw_request}"}
                                ],
                            }
                        ],
                        "generationConfig": {
                            "responseMimeType": "application/json",
                            "temperature": 0.1,
                        },
                    },
                )
                res.raise_for_status()
                content = _strip_code_fences(
                    res.json()["candidates"][0]["content"]["parts"][0]["text"]
                )
                parsed = json.loads(content)
                engine_label = f"Gemini ({model})"

        if parsed:
            return _parse_llm_payload(raw_request, parsed, engine_label)
    except Exception as exc:
        print(f"[BriefReady] LLM request failed, falling back to local engine: {exc}")
        fallback = analyze_deterministic(raw_request)
        fallback.engine_used = "Local Engine"
        return fallback

    return analyze_deterministic(raw_request)
