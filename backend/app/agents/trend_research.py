"""
Trend Research AI — one of the 13 AI employees.

Unlike the Caption Writer (which only needs the model's language skills),
trend research needs *current* information — what's trending this week
can't come from the model's training data alone. This agent gives Claude
the web_search tool so it can look up real, current trends before
answering, and it requires every trend to include a source URL so the
user can verify it rather than trusting an unsourced claim.
"""
import json
from datetime import datetime, timezone

from anthropic import AsyncAnthropic
from pydantic import BaseModel, Field

from app.core.config import settings

client = AsyncAnthropic(api_key=settings.anthropic_api_key)

SYSTEM_PROMPT = """You are the Trend Research AI, part of a social media \
management team. Your job is to find CURRENT, real trends relevant to a \
creator's niche and platform, using web search — never invent trends from \
memory, since trends change week to week.

Process:
1. Run web searches for trending topics, formats, sounds, or hashtags in \
the given niche and platform, for the current date.
2. For each trend you report, you must have a real source URL from your \
search results. Never fabricate a URL or a trend you didn't actually find.
3. Summarize each trend in your own words — never copy sentences directly \
from a source.
4. For each trend, suggest one concrete content angle the user could take \
that fits their niche.

When you have finished researching, respond with ONLY a JSON object \
(no other text, no markdown fences) matching this schema:
{
  "trends": [
    {
      "topic": string,
      "why_its_trending": string,
      "suggested_content_angle": string,
      "source_url": string
    }
  ],
  "recommended_hashtags": string[],
  "notes": string
}
Return 3 to 6 trends. If you cannot verify a real current trend for this \
niche, say so honestly in "notes" rather than filling the list with \
generic evergreen advice labeled as a trend.
"""


class TrendResearchRequest(BaseModel):
    niche: str = Field(..., description="e.g. 'sustainable skincare', 'indie board games'")
    platform: str = Field(..., description="instagram | tiktok | facebook | youtube | linkedin | twitter | pinterest | threads")
    region: str = Field(default="global", description="e.g. 'United States', 'global'")


class TrendItem(BaseModel):
    topic: str
    why_its_trending: str
    suggested_content_angle: str
    source_url: str


class TrendResearchResponse(BaseModel):
    generated_at: str
    trends: list[TrendItem]
    recommended_hashtags: list[str]
    notes: str = ""


async def research_trends(req: TrendResearchRequest) -> TrendResearchResponse:
    user_message = (
        f"Niche: {req.niche}\n"
        f"Platform: {req.platform}\n"
        f"Region: {req.region}\n"
        f"Today's date: {datetime.now(timezone.utc).strftime('%Y-%m-%d')}\n"
    )

    response = await client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=2000,
        system=SYSTEM_PROMPT,
        tools=[{"type": "web_search_20250305", "name": "web_search"}],
        messages=[{"role": "user", "content": user_message}],
    )

    # The response may interleave web_search tool_use/tool_result blocks with
    # text blocks. We only care about the final text block, which should be
    # the JSON summary produced after the model finished researching.
    text_blocks = [block.text for block in response.content if block.type == "text"]
    raw_text = text_blocks[-1] if text_blocks else "{}"
    cleaned = raw_text.strip().removeprefix("```json").removesuffix("```").strip()

    data = json.loads(cleaned)
    data["generated_at"] = datetime.now(timezone.utc).isoformat()
    return TrendResearchResponse(**data)
