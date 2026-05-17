from __future__ import annotations

from collections import Counter, defaultdict
from dataclasses import dataclass
from statistics import mean
from typing import Any


@dataclass(frozen=True)
class ThemeRule:
    name: str
    keywords: tuple[str, ...]
    positive: tuple[str, ...]
    negative: tuple[str, ...]


THEMES = (
    ThemeRule(
        "Service speed",
        ("wait", "waiting", "queue", "slow", "fast", "minutes", "lunch", "before work"),
        ("fast", "before work"),
        ("wait", "waiting", "queue", "slow", "minutes"),
    ),
    ThemeRule(
        "Staff experience",
        ("staff", "barista", "cashier", "manager", "friendly", "politely", "argued", "remembered"),
        ("friendly", "politely", "remembered"),
        ("argued", "overwhelmed"),
    ),
    ThemeRule(
        "Product quality",
        ("coffee", "latte", "cappuccino", "espresso", "matcha", "croissant", "tart", "sandwich", "taste", "cold"),
        ("excellent", "perfect", "best", "amazing", "great", "nice"),
        ("cold", "wrong", "unavailable", "spilled"),
    ),
    ThemeRule(
        "Cleanliness",
        ("clean", "sticky", "restroom", "tray", "table", "cleaned"),
        ("clean", "clean restroom"),
        ("sticky", "not cleaned", "tray"),
    ),
    ThemeRule(
        "Atmosphere",
        ("interior", "music", "playlist", "cozy", "terrace", "loud", "shade", "seats"),
        ("beautiful", "calm", "cozy", "terrace"),
        ("loud", "uncomfortable"),
    ),
    ThemeRule(
        "Value & availability",
        ("price", "prices", "portion", "combo", "unavailable", "empty", "loyalty"),
        ("loyalty", "combo"),
        ("high", "unavailable", "empty"),
    ),
    ThemeRule(
        "Delivery & support",
        ("delivery", "packaging", "leaked", "support", "replacement", "spilled"),
        ("politely",),
        ("leaked", "spilled", "replacement"),
    ),
)

POSITIVE_WORDS = {
    "excellent",
    "great",
    "best",
    "amazing",
    "friendly",
    "perfect",
    "cozy",
    "beautiful",
    "calm",
    "nice",
    "clean",
    "fast",
    "politely",
    "remembered",
}
NEGATIVE_WORDS = {
    "slow",
    "long",
    "overwhelmed",
    "cold",
    "sticky",
    "wrong",
    "argued",
    "ruined",
    "leaked",
    "spilled",
    "loud",
    "unavailable",
    "empty",
    "uncomfortable",
    "high",
}


def _normalise(text: str) -> str:
    return text.lower().replace("‑", "-").replace("—", "-")


def classify_sentiment(rating: int, text: str) -> str:
    clean = _normalise(text)
    pos = sum(1 for word in POSITIVE_WORDS if word in clean)
    neg = sum(1 for word in NEGATIVE_WORDS if word in clean)
    score = (rating - 3) * 1.2 + pos * 0.55 - neg * 0.75
    if score >= 1.2:
        return "positive"
    if score <= -0.7:
        return "negative"
    return "mixed"


def extract_themes(text: str) -> list[str]:
    clean = _normalise(text)
    found = [theme.name for theme in THEMES if any(keyword in clean for keyword in theme.keywords)]
    return found or ["General experience"]


def _theme_polarity(theme: ThemeRule, text: str, rating: int) -> int:
    clean = _normalise(text)
    pos = sum(1 for word in theme.positive if word in clean)
    neg = sum(1 for word in theme.negative if word in clean)
    return (rating - 3) + pos - neg


def enrich_review(review: dict[str, Any]) -> dict[str, Any]:
    themes = extract_themes(review["text"])
    sentiment = classify_sentiment(int(review["rating"]), review["text"])
    urgency = "low"
    if sentiment == "negative" and int(review["rating"]) <= 2:
        urgency = "high"
    elif sentiment != "positive" or int(review["rating"]) <= 3:
        urgency = "medium"
    return {**review, "sentiment": sentiment, "themes": themes, "urgency": urgency}


def analyze_reviews(reviews: list[dict[str, Any]]) -> dict[str, Any]:
    enriched = [enrich_review(review) for review in reviews]
    ratings = [int(review["rating"]) for review in enriched]
    sentiment_counts = Counter(review["sentiment"] for review in enriched)
    location_scores: dict[str, list[int]] = defaultdict(list)
    theme_mentions: Counter[str] = Counter()
    theme_risk: Counter[str] = Counter()
    source_counts: Counter[str] = Counter()

    for review in enriched:
        location_scores[review["location"]].append(int(review["rating"]))
        source_counts[review["source"]] += 1
        clean = review["text"]
        for theme_name in review["themes"]:
            theme_mentions[theme_name] += 1
            rule = next((theme for theme in THEMES if theme.name == theme_name), None)
            if rule and _theme_polarity(rule, clean, int(review["rating"])) < 0:
                theme_risk[theme_name] += 1

    total = len(enriched)
    avg_rating = round(mean(ratings), 2) if ratings else 0
    negative_share = round(sentiment_counts["negative"] / total * 100) if total else 0
    promoter_share = round(sum(1 for rating in ratings if rating >= 4) / total * 100) if total else 0
    health_score = max(0, min(100, round(avg_rating / 5 * 62 + promoter_share * 0.28 - negative_share * 0.45)))

    themes = []
    for name, count in theme_mentions.most_common():
        risk = theme_risk[name]
        risk_share = round(risk / count * 100) if count else 0
        priority = "monitor"
        if risk_share >= 45 or risk >= 2:
            priority = "fix now"
        elif risk_share >= 25:
            priority = "improve"
        themes.append({"name": name, "mentions": count, "risk": risk, "risk_share": risk_share, "priority": priority})

    locations = [
        {"name": name, "avg_rating": round(mean(values), 2), "reviews": len(values)}
        for name, values in sorted(location_scores.items(), key=lambda item: mean(item[1]))
    ]

    top_issues = [theme for theme in themes if theme["priority"] in {"fix now", "improve"}][:4]
    recommendations = build_recommendations(top_issues, locations, negative_share)

    return {
        "summary": {
            "total_reviews": total,
            "avg_rating": avg_rating,
            "health_score": health_score,
            "negative_share": negative_share,
            "promoter_share": promoter_share,
            "sources": dict(source_counts),
        },
        "sentiment": dict(sentiment_counts),
        "themes": themes,
        "locations": locations,
        "recommendations": recommendations,
        "reviews": enriched,
    }


def build_recommendations(issues: list[dict[str, Any]], locations: list[dict[str, Any]], negative_share: int) -> list[dict[str, str]]:
    recs: list[dict[str, str]] = []
    for issue in issues:
        name = issue["name"]
        if name == "Service speed":
            recs.append({"title": "Add a lunch rush playbook", "detail": "Split sandwich prep and cashier roles from 10:00-14:00; track ticket time daily.", "impact": "High"})
        elif name == "Product quality":
            recs.append({"title": "Create a remake policy", "detail": "Wrong or cold drinks should be remade immediately without manager escalation.", "impact": "High"})
        elif name == "Cleanliness":
            recs.append({"title": "Run 20-minute floor checks", "detail": "Assign table, tray and restroom checks to a visible checklist during peak hours.", "impact": "Medium"})
        elif name == "Value & availability":
            recs.append({"title": "Protect hero SKUs", "detail": "Forecast pastry and lunch inventory by location; publish a compact lunch combo.", "impact": "Medium"})
        elif name == "Delivery & support":
            recs.append({"title": "Fix delivery recovery", "detail": "When packaging fails, offer replacement or promo automatically within support macros.", "impact": "Medium"})
        elif name == "Atmosphere":
            recs.append({"title": "Tune work-friendly ambience", "detail": "Lower playlist volume before 18:00 and add terrace shade where guests mention discomfort.", "impact": "Low"})

    if locations:
        weakest = locations[0]
        recs.append({"title": f"Audit {weakest['name']}", "detail": f"This location has the lowest average rating ({weakest['avg_rating']}). Review staffing, stock and cleaning routines there first.", "impact": "High"})
    if negative_share >= 30:
        recs.append({"title": "Close the loop publicly", "detail": "Reply to every 1-2 star review within 24 hours with a concrete fix and recovery offer.", "impact": "High"})
    return recs[:5]
