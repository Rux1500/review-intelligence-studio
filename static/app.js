const raw = document.getElementById("initial-data").textContent;
let data = JSON.parse(raw);
let lang = localStorage.getItem("review-intel-lang") || "en";
let theme = localStorage.getItem("review-intel-theme") || "light";
let priorityFilter = "all";
let sentimentFilter = "all";

const i18n = {
  en: {
    eyebrow: "Local business intelligence",
    heroTitleA: "Turn messy reviews into",
    heroTitleB: "clear priorities.",
    heroSubtitle: "A premium analytics dashboard that converts customer feedback into sentiment, recurring themes, location risk and operational recommendations.",
    viewDashboard: "View dashboard",
    apiDocs: "API docs",
    healthScore: "Customer health",
    healthHint: "Composite score from rating, promoters and negative review pressure.",
    totalReviews: "Reviews",
    avgRating: "Avg rating",
    negativeShare: "Negative share",
    promoters: "Promoters",
    themeMap: "Theme map",
    whatToFix: "What to fix first",
    allPriorities: "All priorities",
    fixNow: "Fix now",
    improve: "Improve",
    monitor: "Monitor",
    locations: "Locations",
    branchHealth: "Branch health",
    sentiment: "Sentiment",
    reviewMix: "Review mix",
    recommendations: "Recommendations",
    operatorPlaybook: "Operator playbook",
    singleReview: "Single review analyzer",
    pasteFeedback: "Paste fresh feedback",
    analyzeBtn: "Analyze",
    rating: "Rating",
    reviewText: "Review text",
    rawSignals: "Raw signals",
    latestReviews: "Latest reviews",
    allSentiments: "All sentiments",
    positive: "Positive",
    mixed: "Mixed",
    negative: "Negative",
    mentions: "mentions",
    risk: "risk",
    reviews: "reviews",
    impact: "impact",
    healthGood: "healthy",
    healthMedium: "watchlist",
    healthLow: "needs attention",
    urgency: "urgency",
    themes: "themes",
  },
  ru: {
    eyebrow: "Аналитика локального бизнеса",
    heroTitleA: "Превращай хаос отзывов в",
    heroTitleB: "ясные приоритеты.",
    heroSubtitle: "Премиальный дашборд, который превращает отзывы клиентов в тональность, повторяющиеся темы, риски филиалов и операционные рекомендации.",
    viewDashboard: "Смотреть дашборд",
    apiDocs: "API",
    healthScore: "Здоровье клиентов",
    healthHint: "Композитная оценка из рейтинга, промоутеров и давления негативных отзывов.",
    totalReviews: "Отзывов",
    avgRating: "Средний рейтинг",
    negativeShare: "Доля негатива",
    promoters: "Промоутеры",
    themeMap: "Карта тем",
    whatToFix: "Что чинить первым",
    allPriorities: "Все приоритеты",
    fixNow: "Чинить сейчас",
    improve: "Улучшить",
    monitor: "Мониторить",
    locations: "Филиалы",
    branchHealth: "Здоровье точек",
    sentiment: "Тональность",
    reviewMix: "Микс отзывов",
    recommendations: "Рекомендации",
    operatorPlaybook: "План действий оператора",
    singleReview: "Анализ одного отзыва",
    pasteFeedback: "Вставь свежий отзыв",
    analyzeBtn: "Анализ",
    rating: "Рейтинг",
    reviewText: "Текст отзыва",
    rawSignals: "Сырые сигналы",
    latestReviews: "Последние отзывы",
    allSentiments: "Все тональности",
    positive: "Позитив",
    mixed: "Смешанные",
    negative: "Негатив",
    mentions: "упоминаний",
    risk: "риск",
    reviews: "отзывов",
    impact: "эффект",
    healthGood: "здорово",
    healthMedium: "под наблюдением",
    healthLow: "нужно внимание",
    urgency: "срочность",
    themes: "темы",
    loading: "Загрузка…",
    analyzeFailed: "Не удалось проанализировать отзыв",
    high: "высокая",
    medium: "средняя",
    low: "низкая",
  },
};

const themeRu = {
  "Service speed": "Скорость обслуживания",
  "Staff experience": "Работа персонала",
  "Product quality": "Качество продукта",
  "Cleanliness": "Чистота",
  "Atmosphere": "Атмосфера",
  "Value & availability": "Цена и наличие",
  "Delivery & support": "Доставка и поддержка",
  "General experience": "Общее впечатление",
};

const locationRu = {
  "Patriarch Ponds": "Патриаршие пруды",
  "Arbat": "Арбат",
  "Tverskaya": "Тверская",
};

const reviewTextRu = {
  "rv-001": "Флэт уайт был отличный, бариста запомнил мой заказ. Единственный минус — после 10 утра очередь движется медленно.",
  "rv-002": "Кофе хороший, но ждать сэндвич 18 минут в обед слишком долго. Персонал выглядел перегруженным.",
  "rv-003": "Красивый интерьер, спокойная музыка, отличное место для работы с ноутбуком. Но Wi‑Fi дважды отваливался.",
  "rv-004": "Холодный капучино, липкий стол, и зону подносов никто не убирал полчаса. Больше не вернусь.",
  "rv-005": "Лучший круассан в районе. Новый сезонный ягодный тарт потрясающий, кассир был очень дружелюбным.",
  "rv-006": "Вкус нормальный, но цены немного высокие для такого размера порции. Было бы лучше с обеденным комбо.",
  "rv-007": "Упаковка доставки протекла, латте приехал наполовину разлитым. Поддержка ответила вежливо, но замену не предложила.",
  "rv-008": "Хороший матча, чистый туалет и достаточно розеток. Иногда плейлист слишком громкий для звонков.",
  "rv-009": "Быстрое обслуживание перед работой, миндальный латте идеальный, программа лояльности наконец имеет смысл.",
  "rv-010": "Персонал был дружелюбный, но двух позиций меню не было, а полка с выпечкой почти пустая к 18:00.",
  "rv-011": "Отличный эспрессо и уютная терраса. Добавьте больше тени снаружи, потому что солнечные места становятся неудобными.",
  "rv-012": "Заказ дважды перепутали, а менеджер спорил вместо того, чтобы исправить ситуацию. Визит был испорчен.",
};

const recommendationRu = {
  "Add a lunch rush playbook": {
    title: "Добавить регламент обеденного пика",
    detail: "Разделить подготовку сэндвичей и кассу с 10:00 до 14:00; ежедневно отслеживать время заказа.",
  },
  "Create a remake policy": {
    title: "Ввести правило быстрой переделки",
    detail: "Неверный или холодный напиток нужно переделывать сразу, без эскалации к менеджеру.",
  },
  "Run 20-minute floor checks": {
    title: "Запустить проверки зала каждые 20 минут",
    detail: "Назначить проверки столов, подносов и туалета по видимому чеклисту в пиковые часы.",
  },
  "Protect hero SKUs": {
    title: "Защитить ключевые позиции меню",
    detail: "Прогнозировать выпечку и обеденный инвентарь по точкам; добавить компактное обеденное комбо.",
  },
  "Fix delivery recovery": {
    title: "Исправить восстановление после проблем доставки",
    detail: "Если упаковка подвела, автоматически предлагать замену или промо через макросы поддержки.",
  },
  "Tune work-friendly ambience": {
    title: "Настроить атмосферу для работы",
    detail: "Снижать громкость плейлиста до 18:00 и добавить тень на террасе, где гости жалуются на дискомфорт.",
  },
  "Close the loop publicly": {
    title: "Публично закрывать негатив",
    detail: "Отвечать на каждый отзыв 1–2 звезды за 24 часа с конкретным исправлением и предложением компенсации.",
  },
};

function t(key) {
  return i18n[lang][key] || i18n.en[key] || key;
}

function trTheme(name) {
  return lang === "ru" ? themeRu[name] || name : name;
}

function trLocation(name) {
  return lang === "ru" ? locationRu[name] || name : name;
}

function trUrgency(value) {
  if (value === "high") return t("high");
  if (value === "medium") return t("medium");
  return t("low");
}

function trRecommendation(rec) {
  if (lang !== "ru") return rec;
  if (rec.title.startsWith("Audit ")) {
    const location = rec.title.replace("Audit ", "");
    return {
      title: `Проверить точку «${trLocation(location)}»`,
      detail: rec.detail.replace(location, trLocation(location)).replace("This location has the lowest average rating", "У этой точки самый низкий средний рейтинг").replace("Review staffing, stock and cleaning routines there first.", "Сначала проверьте персонал, запасы и регламент уборки."),
      impact: rec.impact,
    };
  }
  return recommendationRu[rec.title] ? { ...rec, ...recommendationRu[rec.title] } : rec;
}

function applyText() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.getElementById("langToggle").textContent = lang === "en" ? "RU" : "EN";
  document.getElementById("themeToggle").textContent = theme === "dark" ? "☾" : "☀";
}

function applyTheme() {
  document.documentElement.classList.toggle("dark", theme === "dark");
  localStorage.setItem("review-intel-theme", theme);
}

function priorityClass(priority) {
  if (priority === "fix now") return "fix";
  if (priority === "improve") return "improve";
  return "monitor";
}

function priorityLabel(priority) {
  if (priority === "fix now") return t("fixNow");
  if (priority === "improve") return t("improve");
  return t("monitor");
}

function sentimentLabel(sentiment) {
  return t(sentiment);
}

function healthLabel(score) {
  if (score >= 72) return t("healthGood");
  if (score >= 52) return t("healthMedium");
  return t("healthLow");
}

function renderStats() {
  const summary = data.summary;
  document.getElementById("healthScore").textContent = summary.health_score;
  document.getElementById("healthLabel").textContent = healthLabel(summary.health_score);
  document.getElementById("healthFill").style.width = `${summary.health_score}%`;
  document.getElementById("stats").innerHTML = [
    [summary.total_reviews, t("totalReviews")],
    [summary.avg_rating.toFixed(2), t("avgRating")],
    [`${summary.negative_share}%`, t("negativeShare")],
    [`${summary.promoter_share}%`, t("promoters")],
  ].map(([value, label]) => `<article class="stat"><span>${label}</span><strong>${value}</strong></article>`).join("");
}

function renderThemes() {
  const themes = priorityFilter === "all" ? data.themes : data.themes.filter((theme) => theme.priority === priorityFilter);
  document.getElementById("themes").innerHTML = themes.map((theme) => `
    <article class="theme">
      <div class="theme-top">
        <strong>${trTheme(theme.name)}</strong>
        <span class="badge ${priorityClass(theme.priority)}">${priorityLabel(theme.priority)}</span>
      </div>
      <div class="bar"><span style="width:${Math.max(theme.risk_share, 8)}%"></span></div>
      <div class="theme-meta">${theme.mentions} ${t("mentions")} · ${theme.risk_share}% ${t("risk")}</div>
    </article>
  `).join("");
}

function renderLocations() {
  document.getElementById("locations").innerHTML = data.locations.map((location) => `
    <article class="location">
      <div class="location-top">
        <strong>${trLocation(location.name)}</strong>
        <span class="location-score">${location.avg_rating.toFixed(1)}</span>
      </div>
      <div class="theme-meta">${location.reviews} ${t("reviews")}</div>
    </article>
  `).join("");
}

function renderSentiment() {
  const total = Math.max(data.summary.total_reviews, 1);
  const items = ["positive", "mixed", "negative"];
  document.getElementById("sentiment").innerHTML = items.map((key) => {
    const count = data.sentiment[key] || 0;
    const pct = Math.round(count / total * 100);
    return `<article class="sentiment-card"><span>${sentimentLabel(key)}</span><strong>${pct}%</strong><div class="theme-meta">${count} ${t("reviews")}</div></article>`;
  }).join("");
}

function renderRecommendations() {
  document.getElementById("recommendations").innerHTML = data.recommendations.map((raw) => {
    const rec = trRecommendation(raw);
    return `
    <article class="rec">
      <div class="rec-head">
        <strong>${rec.title}</strong>
        <span class="badge improve">${t("impact")}: ${rec.impact.toLowerCase() === "high" ? t("high") : rec.impact.toLowerCase() === "medium" ? t("medium") : t("low")}</span>
      </div>
      <p>${rec.detail}</p>
    </article>
  `;
  }).join("");
}

function renderReviews() {
  const reviews = sentimentFilter === "all" ? data.reviews : data.reviews.filter((review) => review.sentiment === sentimentFilter);
  document.getElementById("reviews").innerHTML = reviews.map((review) => `
    <article class="review">
      <div class="review-top">
        <div>
          <strong>${review.author}</strong>
          <div class="review-meta">${review.source} · ${trLocation(review.location)} · ${review.date} · ${review.rating}/5</div>
        </div>
        <span class="badge ${review.sentiment === "negative" ? "fix" : review.sentiment === "mixed" ? "improve" : "monitor"}">${sentimentLabel(review.sentiment)}</span>
      </div>
      <p>${lang === "ru" ? reviewTextRu[review.id] || review.text : review.text}</p>
      <div class="tags">${review.themes.map((theme) => `<span class="tag">${trTheme(theme)}</span>`).join("")}</div>
    </article>
  `).join("");
}

function renderAll() {
  applyText();
  applyTheme();
  renderStats();
  renderThemes();
  renderLocations();
  renderSentiment();
  renderRecommendations();
  renderReviews();
}

async function analyzeManualReview() {
  const rating = Number(document.getElementById("manualRating").value);
  const text = document.getElementById("manualText").value.trim();
  if (!text) return;
  const result = document.getElementById("analysisResult");
  result.innerHTML = `<div class="theme-meta">${t("loading")}</div>`;
  try {
    const response = await fetch("/api/analyze-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, text }),
    });
    const payload = await response.json();
    result.innerHTML = `
      <h3>${sentimentLabel(payload.review.sentiment)}</h3>
      <div class="theme-meta">${t("urgency")}: ${trUrgency(payload.review.urgency)}</div>
      <div class="tags">${payload.review.themes.map((theme) => `<span class="tag">${trTheme(theme)}</span>`).join("")}</div>
    `;
  } catch {
    result.innerHTML = `<div class="theme-meta">${t("analyzeFailed")}</div>`;
  }
}

document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("langToggle").addEventListener("click", () => {
  lang = lang === "en" ? "ru" : "en";
  localStorage.setItem("review-intel-lang", lang);
  renderAll();
});
document.getElementById("themeToggle").addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  renderAll();
});
document.getElementById("priorityFilter").addEventListener("change", (event) => {
  priorityFilter = event.target.value;
  renderThemes();
});
document.getElementById("sentimentFilter").addEventListener("change", (event) => {
  sentimentFilter = event.target.value;
  renderReviews();
});
document.getElementById("analyzeBtn").addEventListener("click", analyzeManualReview);

renderAll();
analyzeManualReview();
