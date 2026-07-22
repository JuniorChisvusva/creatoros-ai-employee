from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import agents, workspaces

app = FastAPI(
    title=settings.app_name,
    description="Backend API for CreatorOS AI Employee",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(agents.router)
app.include_router(workspaces.router)


@app.get("/health")
async def health():
    return {"status": "ok", "environment": settings.environment}
