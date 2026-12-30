"""
Backend Evidence & Schema Validation Layer.

Enforces BriefReady's core verification rules:
1. Every Confirmed item MUST carry an exact substring match in original_request.
2. Every Unclear item MUST quote the exact ambiguous phrase from original_request.
3. Every Missing item MUST have evidence = "Not mentioned in request".
4. Questions are sorted by High -> Medium -> Low priority.
"""

import re
from typing import Optional
from schemas import AnalysisResponse, ClarificationQuestion, RequirementItem


def find_exact_substring(source_text: str, candidate_quote: str) -> Optional[str]:
    if not candidate_quote or not candidate_quote.strip():
        return None
    cleaned = candidate_quote.strip().strip('"\'“”')
    if not cleaned:
        return None

    idx = source_text.lower().find(cleaned.lower())
    if idx != -1:
        return source_text[idx : idx + len(cleaned)]

    pattern = re.sub(r"\s+", r"\\s+", re.escape(cleaned))
    match = re.search(pattern, source_text, flags=re.IGNORECASE)
    if match:
        return match.group(0)

    return None


def validate_and_enforce_evidence(response: AnalysisResponse) -> AnalysisResponse:
    original = response.original_request

    validated_confirmed = []
    for entry in response.confirmed:
        exact = find_exact_substring(original, entry.evidence)
        if exact:
            validated_confirmed.append(
                RequirementItem(
                    item=entry.item.strip(),
                    evidence=exact,
                    explanation=entry.explanation.strip(),
                )
            )

    validated_unclear = []
    for entry in response.unclear:
        exact = find_exact_substring(original, entry.evidence)
        if exact:
            validated_unclear.append(
                RequirementItem(
                    item=entry.item.strip(),
                    evidence=exact,
                    explanation=entry.explanation.strip(),
                )
            )

    validated_missing = [
        RequirementItem(
            item=entry.item.strip(),
            evidence="Not mentioned in request",
            explanation=entry.explanation.strip(),
        )
        for entry in response.missing
        if entry.item.strip()
    ]

    validated_deliverables = [
        d.strip() for d in response.deliverables if isinstance(d, str) and d.strip()
    ]

    priority_rank = {"High": 0, "Medium": 1, "Low": 2}
    validated_questions = sorted(
        [
            ClarificationQuestion(
                question=q.question.strip(),
                priority=q.priority,
            )
            for q in response.questions
            if q.question.strip()
        ],
        key=lambda q: priority_rank[q.priority],
    )

    return AnalysisResponse(
        original_request=original,
        engine_used=response.engine_used,
        confirmed=validated_confirmed,
        unclear=validated_unclear,
        missing=validated_missing,
        project_brief=response.project_brief.strip() or "To be confirmed",
        deliverables=validated_deliverables,
        questions=validated_questions,
    )
