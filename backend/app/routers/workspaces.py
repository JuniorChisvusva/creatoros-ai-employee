from fastapi import APIRouter, Depends

from app.core.auth import get_current_user, CurrentUser

router = APIRouter(prefix="/workspaces", tags=["workspaces"])


@router.get("/me")
async def my_workspaces(current_user: CurrentUser = Depends(get_current_user)):
    """
    Placeholder — replace with a real Supabase query against
    `workspace_members` once you've run docs/schema.sql against your project.
    """
    return {
        "user_id": current_user.user_id,
        "workspaces": [],
        "note": "Wire this up to Supabase once schema.sql has been applied.",
    }
