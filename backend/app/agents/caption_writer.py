"""
Caption Writer AI — one of the 13 AI employees.

This is the reference implementation for how every agent in the system
should be built: a typed input/output schema + a single call to the model
provider with a tightly-scoped system prompt. Copy this pattern for
Script Writer, SEO, Trend Research, etc.
"""
import json
from anthropic import AsyncAnthropic
from pydantic import BaseModel, Field

from app.core.config import settings

client = AsyncAnthropic(api_key=settings.anthropic_api_key)

SYSTEM_PROMPT = """You are the Caption Writer AI, part of a social media \
management team. Given a description of a post and its target platform, \
you write a short, scroll-stopping caption and a list of relevant hashtags.

Rules:
- Match tone and length conventions to the platform (e.g. Instagram allows \
longer captions; X/Twitter and Threads should be short and punchy).
- Never fabricate statistics, claims, or quotes about real people or brands.
- Hashtags should be a mix of broad and niche tags relevant to the topic.
- Respond ONLY with valid JSON matching this schema, no other text:
{"caption": string, "hashtags": string[], "alt_text": string}
"""


class CaptionRequest(BaseModel):
    platform: str = Field(..., description="instagram | tiktok | facebook | youtube | linkedin | twitter | pinterest | threads")
    topic: str = Field(..., description="What the post is about")
    tone: str = Field(default="friendly and energetic")
    include_cta: bool = Field(default=True, description="Whether to include a call to action")


class CaptionResponse(BaseModel):
    caption: str
    hashtags: list[str]
    alt_text: str


async def generate_caption(req: CaptionRequest) -> CaptionResponse:
    user_message = (
        f"Platform: {req.platform}\n"
        f"Topic: {req.topic}\n"
        f"Tone: {req.tone}\n"
        f"Include a call to action: {req.include_cta}\n"
    )

    response = await client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=500,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_message}],
    )

    raw_text = "".join(block.text for block in response.content if block.type == "text")
    cleaned = raw_text.strip().removeprefix("```json").removesuffix("```").strip()
    data = json.loads(cleaned)
    return CaptionResponse(**data)
