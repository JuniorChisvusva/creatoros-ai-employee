"""
Designer AI — one of the 13 AI employees.

Two-step pipeline, which is the right pattern any time you combine a
language model with an image model:

1. Claude expands the user's rough idea ("eco-friendly skincare launch,
   minimalist style") into one fully-specified, well-engineered prompt per
   image — image models produce far better results from a detailed prompt
   than from a short one, and for a carousel each slide needs its own
   prompt that stays visually consistent with the others.
2. Each engineered prompt is sent to Flux (Black Forest Labs API) to
   actually render the image. Flux's API is asynchronous: you submit a
   request and get back a polling URL, then poll until the image is ready.

Requires a Black Forest Labs API key (FLUX_API_KEY) — sign up at
https://bfl.ai. Model slugs occasionally change; `settings.flux_model`
is configurable so you're not stuck editing code when they do.
"""
import asyncio
import json

import httpx
from anthropic import AsyncAnthropic
from pydantic import BaseModel, Field

from app.core.config import settings

client = AsyncAnthropic(api_key=settings.anthropic_api_key)

# platform + post_type -> (width, height), kept to values Flux accepts (multiples of 32)
DIMENSIONS = {
    ("instagram", "feed_post"): (1088, 1088),
    ("instagram", "story"): (1088, 1920),
    ("instagram", "carousel"): (1088, 1088),
    ("tiktok", "feed_post"): (1088, 1920),
    ("facebook", "feed_post"): (1200, 630),
    ("linkedin", "feed_post"): (1200, 627),
    ("pinterest", "feed_post"): (1000, 1500),
    ("youtube", "thumbnail"): (1280, 720),
    ("threads", "feed_post"): (1088, 1088),
    ("twitter", "feed_post"): (1200, 675),
}
DEFAULT_DIMENSIONS = (1088, 1088)

PROMPT_ENGINEER_SYSTEM_PROMPT = """You are the Designer AI's prompt-writing \
stage, part of a social media management team. Given a topic, platform, \
visual style, and number of images needed, write fully-specified prompts \
for an image generation model (Flux).

Rules:
- Each prompt must be self-contained: describe subject, composition, \
lighting, color palette, and style in concrete visual terms. Image models \
do not "infer" — describe exactly what should be in frame.
- If more than one image is requested (a carousel), keep a consistent \
visual style, palette, and subject thread across all of them, but vary \
the composition/focus of each slide so the set doesn't look repetitive.
- Never reference real, named public figures, brand logos, or copyrighted \
characters in a prompt.
- Also write a short, factual alt-text description for each image (for \
accessibility — describe what will be in the image, not marketing copy).
- Respond ONLY with valid JSON, no other text, no markdown fences:
{"images": [{"prompt": string, "alt_text": string}]}
"""


class DesignerRequest(BaseModel):
    platform: str = Field(..., description="instagram | tiktok | facebook | youtube | linkedin | twitter | pinterest | threads")
    post_type: str = Field(default="feed_post", description="feed_post | story | carousel | thumbnail")
    topic: str = Field(..., description="What the graphic should show/promote")
    style: str = Field(default="clean modern minimalist", description="Visual style direction")
    num_images: int = Field(default=1, ge=1, le=8, description="Use >1 for a carousel")


class DesignedImage(BaseModel):
    prompt: str
    alt_text: str
    image_url: str


class DesignerResponse(BaseModel):
    platform: str
    post_type: str
    images: list[DesignedImage]


async def _write_image_prompts(req: DesignerRequest) -> list[dict]:
    user_message = (
        f"Platform: {req.platform}\n"
        f"Post type: {req.post_type}\n"
        f"Topic: {req.topic}\n"
        f"Style: {req.style}\n"
        f"Number of images needed: {req.num_images}\n"
    )
    response = await client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1200,
        system=PROMPT_ENGINEER_SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_message}],
    )
    raw_text = "".join(block.text for block in response.content if block.type == "text")
    cleaned = raw_text.strip().removeprefix("```json").removesuffix("```").strip()
    data = json.loads(cleaned)
    return data["images"][: req.num_images]


async def _generate_image(prompt: str, width: int, height: int, http: httpx.AsyncClient) -> str:
    submit = await http.post(
        f"https://api.bfl.ai/v1/{settings.flux_model}",
        headers={
            "accept": "application/json",
            "x-key": settings.flux_api_key,
            "Content-Type": "application/json",
        },
        json={"prompt": prompt, "width": width, "height": height},
    )
    submit.raise_for_status()
    submitted = submit.json()
    polling_url = submitted["polling_url"]

    # Poll until the image is ready. Flux generations typically take a few
    # seconds; we cap total wait time so a stuck request can't hang forever.
    for _ in range(60):
        await asyncio.sleep(1)
        poll = await http.get(polling_url, headers={"accept": "application/json", "x-key": settings.flux_api_key})
        poll.raise_for_status()
        result = poll.json()
        if result["status"] == "Ready":
            return result["result"]["sample"]
        if result["status"] in ("Error", "Failed"):
            raise RuntimeError(f"Flux generation failed: {result}")

    raise TimeoutError("Flux generation did not complete within the timeout window")


async def generate_design(req: DesignerRequest) -> DesignerResponse:
    width, height = DIMENSIONS.get((req.platform, req.post_type), DEFAULT_DIMENSIONS)
    prompt_specs = await _write_image_prompts(req)

    async with httpx.AsyncClient(timeout=90) as http:
        image_urls = await asyncio.gather(
            *[_generate_image(spec["prompt"], width, height, http) for spec in prompt_specs]
        )

    images = [
        DesignedImage(prompt=spec["prompt"], alt_text=spec["alt_text"], image_url=url)
        for spec, url in zip(prompt_specs, image_urls)
    ]
    return DesignerResponse(platform=req.platform, post_type=req.post_type, images=images)
