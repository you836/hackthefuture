from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


class AnalyzeRequest(BaseModel):
    raw_request: str = Field(
        ...,
        description="Unedited client project request pasted from chat or email.",
    )
    model: Optional[str] = Field(
        default=None,
        description="Selected model ID (e.g., llama-3.3-70b-versatile or local-fallback).",
    )

    @field_validator("raw_request")
    @classmethod
    def validate_raw_request(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Project request cannot be empty.")
        if len(cleaned) < 10:
            raise ValueError(
                "Please enter at least 10 characters so BriefReady can extract requirements."
            )
        if len(cleaned) > 5000:
            raise ValueError(
                "Project request exceeds the 5,000-character limit. Please shorten or split the message."
            )
        if not any(ch.isalnum() for ch in cleaned):
            raise ValueError(
                "Project request appears malformed. Please paste a readable client message."
            )
        return cleaned


class ModelOption(BaseModel):
    id: str
    name: str
    provider: str
    badge: str
    description: str


class RequirementItem(BaseModel):
    item: str
    evidence: str
    explanation: str


class ClarificationQuestion(BaseModel):
    question: str
    priority: Literal["High", "Medium", "Low"] = "Medium"


class AnalysisResponse(BaseModel):
    original_request: str
    engine_used: str
    confirmed: List[RequirementItem]
    unclear: List[RequirementItem]
    missing: List[RequirementItem]
    project_brief: str
    deliverables: List[str]
    questions: List[ClarificationQuestion]
