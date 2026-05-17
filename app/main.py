from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app.analyzer import analyze_reviews, enrich_review

ROOT_DIR = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT_DIR / "data" / "reviews.json"
STATIC_DIR = ROOT_DIR / "static"

app = FastAPI(title="Review Intelligence Studio", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


class ReviewInput(BaseModel):
    rating: int = Field(ge=1, le=5)
    text: str = Field(min_length=3)
    source: str = "Manual"
    location: str = "Flagship"
    author: str = "Guest"
    date: str = "2026-05-05"


def load_reviews() -> list[dict[str, Any]]:
    with DATA_PATH.open("r", encoding="utf-8") as file:
        return json.load(file)


@app.get("/")
async def index() -> HTMLResponse:
    html = (STATIC_DIR / "index.html").read_text(encoding="utf-8")
    initial_data = json.dumps(analyze_reviews(load_reviews()), ensure_ascii=False)
    return HTMLResponse(
        html.replace("__INITIAL_DATA__", initial_data),
        headers={"Cache-Control": "no-store, max-age=0"},
    )


@app.get("/api/health")
async def health() -> dict[str, Any]:
    reviews = load_reviews()
    return {"status": "ok", "reviews": len(reviews), "app": "review-intelligence-studio"}


@app.get("/api/reviews")
async def reviews() -> list[dict[str, Any]]:
    return load_reviews()


@app.get("/api/analyze")
async def analyze() -> dict[str, Any]:
    return analyze_reviews(load_reviews())


@app.post("/api/analyze-review")
async def analyze_single(review: ReviewInput) -> dict[str, Any]:
    payload = review.model_dump()
    payload["id"] = "manual-review"
    enriched = enrich_review(payload)
    combined = load_reviews() + [payload]
    return {"review": enriched, "market": analyze_reviews(combined)}
