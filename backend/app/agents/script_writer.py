"""
Script Writer AI — one of the 13 AI employees.

Writes structured video scripts (hook, scene-by-scene breakdown, CTA) for
short-form video (Reels/TikTok/Shorts) or longer YouTube content. Pure
language-generation task, same pattern as Caption Writer: no web search
needed, one call to the Claude API with a tightly-scoped system prompt.

The output is intentionally structured as a scene list (not just a wall of
text) because that's what the Video Editor AI (next module) and a human
editor both need to actually shoot or edit against.
"""
import json

from anthropic import AsyncAnthropic
from pydantic import BaseModel, Field

from app.core.config import settings

client = AsyncAnthropic(api_key=settings.anthropic_api_key)

SYSTEM_PROMPT = """You are the Script Writer AI, part of a social media \
management team. Given a topic, platform, target length, and style, you \
write a scene-by-scene video script.

Rules:
- The hook (first line, roughly the first 3 seconds) must be able to stop \
someone mid-scroll — a bold claim, a question, or an unexpected visual \
direction. Never open with "Hey guys" or "In this video".
- Break the rest of the script into scenes. Each scene needs: an \
approximate timestamp range, a visual direction (what's on screen or what \
the creator is doing), the voiceover or dialogue line, and on-screen text \
if relevant.
- Match pacing to the platform: TikTok/Reels/Shorts need a cut or new \
visual beat every 2-4 seconds; longer YouTube content can hold a scene \
for 15-30 seconds.
- End with a specific, single call to action (not "like and subscribe" \
generically — tie it to the topic).
- Never fabricate statistics, quotes, or claims about real people or \
brands within the script content.
- Respond ONLY with valid JSON matching this schema, no other text, no \
markdown fences:
{
  "hook": string,
  "scenes": [
    {"timestamp": string, "visual_direction": string, "voiceover_or_dialogue": string, "on_screen_text": string}
  ],
  "cta": string,
  "estimated_duration_seconds": number
}
"""


class ScriptWriterRequest(BaseModel):
    platform: str = Field(..., description="tiktok | instagram_reels | youtube_shorts | youtube_long | linkedin")
    topic: str = Field(..., description="What the video is about")
    target_length_seconds: int = Field(default=30, ge=10, le=1200)
    style: str = Field(default="talking head", description="e.g. talking head, voiceover + b-roll, tutorial, storytime")
    key_points: list[str] = Field(default_factory=list, description="Specific points that must be covered")


class Scene(BaseModel):
    timestamp: str
    visual_direction: str
    voiceover_or_dialogue: str
    on_screen_text: str = ""


class ScriptWriterResponse(BaseModel):
    hook: str
    scenes: list[Scene]
    cta: str
    estimated_duration_seconds: float


async def generate_script(req: ScriptWriterRequest) -> ScriptWriterResponse:
    key_points_text = "\n".join(f"- {p}" for p in req.key_points) or "(none specified — use your judgment)"

    user_message = (
        f"Platform: {req.platform}\n"
        f"Topic: {req.topic}\n"
        f"Target length: {req.target_length_seconds} seconds\n"
        f"Style: {req.style}\n"
        f"Key points to cover:\n{key_points_text}\n"
    )

    response = await client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1500,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_message}],
    )

    raw_text = "".join(block.text for block in response.content if block.type == "text")
    cleaned = raw_text.strip().removeprefix("```json").removesuffix("```").strip()
    data = json.loads(cleaned)
    return ScriptWriterResponse(**data)
