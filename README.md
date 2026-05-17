# Review Intelligence Studio

![Python](https://img.shields.io/badge/python-3.11+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

AI-style business intelligence dashboard for local business reviews.

## 🟢 Live demo

| What | Where |
|---|---|
| Live demo | **http://89.167.48.92:8011** |
| Health probe | http://89.167.48.92:8011/api/health |

12 demo reviews across multiple branches, sentiment scoring, recurring theme extraction, branch-level risk view, and per-review deep-dive — all bilingual (RU/EN).

## What it does

- Loads demo reviews from `data/reviews.json`
- Classifies sentiment: positive, mixed, negative
- Extracts recurring operational themes
- Scores customer health, branch health and theme risk
- Generates operator recommendations
- Supports RU/EN language toggle and dark/light theme
- Exposes FastAPI endpoints and a static premium dashboard

## Stack

- FastAPI
- Pydantic
- Vanilla HTML/CSS/JS
- JSON seed data

## Run locally

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8011
```

Open `http://127.0.0.1:8011`.

## API

- `GET /api/health`
- `GET /api/reviews`
- `GET /api/analyze`
- `POST /api/analyze-review`

## Production

Live demo: `http://89.167.48.92:8011`
