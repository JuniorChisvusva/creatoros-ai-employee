from fastapi import APIRouter, Depends

from app.core.auth import get_current_user, CurrentUser
from app.agents.caption_writer import generate_caption, CaptionRequest, CaptionResponse
from app.agents.trend_research import research_trends, TrendResearchRequest, TrendResearchResponse
from app.agents.script_writer import generate_script, ScriptWriterRequest, ScriptWriterResponse
from app.agents.designer import generate_design, DesignerRequest, DesignerResponse

router = APIRouter(prefix="/agents", tags=["agents"])


@router.post("/caption-writer", response_model=CaptionResponse)
async def caption_writer_endpoint(
    payload: CaptionRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> CaptionResponse:
    """
    Generates a caption + hashtags for a post. This is a *generation* action
    only (no posting), so it does not require the pending_actions approval
    gate — approval is only required for actions that touch a live account.
    """
    return await generate_caption(payload)


@router.post("/trend-research", response_model=TrendResearchResponse)
async def trend_research_endpoint(
    payload: TrendResearchRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> TrendResearchResponse:
    """
    Researches current trends for a niche/platform using live web search.
    Read-only — safe to run with no approval gate. In a later phase this
    should also write a row to `agent_tasks` (agent_name='trend_research')
    so results show up in the workspace's task history.
    """
    return await research_trends(payload)


@router.post("/script-writer", response_model=ScriptWriterResponse)
async def script_writer_endpoint(
    payload: ScriptWriterRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> ScriptWriterResponse:
    """
    Generates a scene-by-scene video script. Generation-only, no approval
    gate needed — the approval gate applies once a Video Editor AI (a later
    module) turns this into an actual rendered video/post.
    """
    return await generate_script(payload)


@router.post("/designer", response_model=DesignerResponse)
async def designer_endpoint(
    payload: DesignerRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> DesignerResponse:
    """
    Generates one or more images (a single graphic or a carousel) via
    Claude (prompt engineering) + Flux (rendering). Requires FLUX_API_KEY
    to be set — generation-only, no approval gate needed until the image
    is attached to a post that gets published.
    """
    return await generate_design(payload)
