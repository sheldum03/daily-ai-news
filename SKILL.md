---
name: daily-ai-news
description: |
  AI-powered daily news aggregator that delivers formatted reports with
  deduplication, trend tracking, and multiple output formats.

  Supports: Obsidian, Markdown (blog), Newsletter (email).
  Features: Smart deduplication, configurable sources, trend analysis.

  Triggers: "today's AI news", "AI updates", "daily AI briefing",
  "给我今天的AI资讯", "AI有什么新动态", "AI news report"
---

# Daily AI News Briefing

AI-powered news aggregator with smart deduplication, trend tracking, and multi-format output.

## Prerequisites

- **Node.js** 18+ (for scripts)
- **GEMINI_API_KEY** (optional) — enables AI image generation via Gemini API

## Quick Start

```
"今天AI有什么新闻？"           → Obsidian report (default)
"AI news in markdown format"  → Blog-ready markdown
"Generate AI newsletter"      → Email newsletter format
"AI trends this week"         → Trend analysis from history
```

## Workflow

```
Phase 0: Configuration
  ├─ Load config/sources.json
  ├─ Check GEMINI_API_KEY (optional)
  └─ Confirm output format & paths
      ↓
Phase 1: Information Gathering
  ├─ Parallel WebFetch from enabled sources (by weight)
  └─ Parallel WebSearch with configured queries
      ↓
Phase 2: Deduplication & Filtering
  ├─ node scripts/dedupe.mjs
  ├─ Exclude already-reported via history.json
  └─ Quality filter (remove stale/marketing/low-quality)
      ↓
Phase 3: Categorization (5 categories)
      ↓
Phase 4: Image Generation (optional, non-blocking)
      ↓
Phase 5: Report Generation (template-based)
      ↓
Phase 6: Save & History
```

---

## Phase 0: Configuration

Read `config/sources.json` to load all runtime settings.

```jsonc
// config/sources.json (example structure)
{
  "sources": [
    { "name": "VentureBeat AI", "url": "https://venturebeat.com/category/ai/", "enabled": true, "weight": 10 },
    { "name": "TechCrunch AI", "url": "https://techcrunch.com/category/artificial-intelligence/", "enabled": true, "weight": 9 }
  ],
  "search_queries": [
    "AI news today",
    "AI research paper breakthrough",
    "AI startup funding",
    "new AI tool launch"
  ],
  "output": {
    "default_format": "obsidian",
    "obsidian_vault": "<YOUR_OBSIDIAN_VAULT>/AI-info/"
  }
}
```

**Steps:**

1. Load `config/sources.json`. If missing, fall back to hardcoded defaults.
2. Check if `GEMINI_API_KEY` is set. If not, log a note and proceed without images.
3. Confirm output format with user (default: `obsidian`). Options: `obsidian`, `markdown`, `newsletter`.
4. If `obsidian` format, confirm vault path exists. If not, ask the user.
5. Load `config/interests.json` if it exists. This defines the user's focus areas — companies, topics, and keywords that should be prioritized in the report. If missing, skip personalization.

**Output:** Resolved config object with sources, queries, format, and paths.

---

## Phase 1: Information Gathering

### Step 1.1: Fetch from Sources (Parallel)

Filter `sources` where `enabled: true`, sort by `weight` descending, take top 5.

Use **parallel** `WebFetch` calls — one per source. Prompt each with:
> "Extract all AI news headlines, summaries, dates, and links from this page."

### Step 1.2: Web Search (Parallel)

Use **parallel** `WebSearch` calls for each query in `config.search_queries`.
Always include current date in queries. Prioritize last 24-48 hours.

### Step 1.3: Fetch Full Articles

For the top 10-15 most relevant stories, use `WebFetch` to retrieve full content
for accurate summarization.

**Output:** Raw article list (title, summary, url, date, source).

---

## Phase 2: Deduplication & Filtering

### Step 2.1: Deduplication & Coverage Scoring

```bash
echo '<raw_articles_json>' | node scripts/dedupe.mjs
```

The script performs two operations:

1. **Within-batch merge** — Groups articles about the same story from different sources (title similarity ≥ 0.3). Merged articles gain `source_count` and `sources` fields. Articles are sorted by coverage count descending.
2. **History dedup** — Filters out previously reported stories (URL match or title similarity ≥ 0.85).

Articles covered by **3+ sources** are automatically flagged as high-coverage stories and appear first in their category. The renderer displays a coverage badge (e.g., "🔥3源") for these articles.

### Step 2.2: History Exclusion

```bash
echo '["https://example.com/article1","https://example.com/article2"]' | node scripts/history.mjs check
```

Outputs `{ "found": [...], "not_found": [...] }`. Remove articles in `found` (previously reported).

### Step 2.3: Quality Filter

Remove articles that are:
- Older than 3 days (unless highly significant)
- Marketing fluff or promotional content
- Tangentially related to AI
- Low-substance (listicles, click-bait)

**Output:** Filtered, deduplicated article list (typically 10-20 articles).

### Step 2.4: Interest Boosting

If `config/interests.json` is loaded, scan each article's title and summary for matches against `companies` and `topics` lists. Matching articles receive a priority boost (used for ordering within categories — interest-matched articles appear first).

This does NOT filter out non-matching articles. All quality articles are kept; matching ones are just promoted to the top of their category.

---

## Phase 3: Categorization

Organize filtered articles into 5 categories, each with 2-4 items:

| Category | Content Types |
|:---------|:-------------|
| Major Announcements | Product launches, model releases, major company news |
| Research & Papers | Academic breakthroughs, new papers, novel techniques, benchmarks |
| Industry & Business | Funding, M&A, partnerships, market trends |
| Tools & Applications | New frameworks, practical applications, open source releases |
| Policy & Ethics | Regulations, safety, social impact, government initiatives |

If a category has no items, omit it. Each article gets:
- Concise summary (2-3 sentences)
- Key highlights marked with `==text==`
- Source attribution with link

**Output:** Categorized article map.

---

## Phase 4: Image Generation (Optional, Non-blocking)

Generate **2-3 images only**: 1 cover image + 1-2 data chart images.

If `GEMINI_API_KEY` is not set or generation fails, **skip entirely** — do not retry, do not block the report.

### Cover Image

```bash
GEMINI_API_KEY=$GEMINI_API_KEY node scripts/generate-image.mjs \
  --prompt "flat illustration style, <theme based on top story>, no text no letters" \
  --output "<output_dir>/assets/YYYY-MM-DD-cover.jpg" \
  --aspect "16:9" \
  --resolution "2K"
```

### Chart Images (1-2)

Use prompts from `references/chart-prompts.md`. Chinese-language prompts for data visualizations.

```bash
GEMINI_API_KEY=$GEMINI_API_KEY node scripts/generate-image.mjs \
  --prompt "<chart prompt from references/chart-prompts.md>" \
  --output "<output_dir>/assets/YYYY-MM-DD-chart-01.jpg" \
  --aspect "16:9" \
  --resolution "2K"
```

Generate images sequentially to avoid API rate limits.

**Output:** 0-3 image files in `assets/`.

---

## Phase 5: Report Generation

### Step 5.1: Trend Context

Before rendering the template, gather trend data to enrich the report.

**Basic trends:**

```bash
node scripts/history.mjs trends --days 7
```

From the output, extract:
- **Top 5 keywords** with their occurrence counts
- **Category distribution** (which categories dominated the past 7 days)

**Cross-day correlation:**

After trends, run the correlate command with today's articles as input:

```bash
echo '<today_articles_json>' | node scripts/history.mjs correlate --days 7
```

This outputs a JSON object with four sections:
- `recurring_topics` -- keywords appearing 3+ times across days, with trend direction (rising/stable/declining)
- `continuing_stories` -- today's articles that relate to prior coverage (title similarity > 0.4)
- `new_topics` -- keywords appearing today for the first time
- `category_shift` -- comparison of today's dominant category vs. the week's

Use this data to enrich the report in four ways:

1. **Trends section**: Populate the "Trends | 本周趋势" section in the template with the top keywords and a trend observation summarizing the week's trajectory (e.g., "本周 Agent 相关新闻出现 X 次，呈上升趋势").
2. **Recurring topic markers**: For each `recurring_topics` entry, mark relevant articles in the report body. Append a note like "📍 本周第N次出现" to article summaries whose keyword matches a recurring topic.
3. **Continuing Stories**: Add a "Continuing Stories | 持续追踪" subsection inside the Trends section listing each `continuing_stories` entry -- the today article title plus its related historical articles with dates. This helps readers see multi-day story arcs.
4. **Category shift note**: If `category_shift.shift_note` indicates a shift, mention it in the trend observation.

If `history.json` is empty or the commands fail, skip this step and leave the Trends section out of the final report.

### Step 5.2: Render Report

Construct a JSON data object conforming to the report schema, then pipe it to
`scripts/render.mjs` to produce format-specific output.

**Report data schema:**

```jsonc
{
  "date": "YYYY-MM-DD",
  "article_count": 18,
  "sources_count": 6,
  "tldr": ["point1", "point2", "..."],       // 3-5 bullet points
  "cover_image": "path or null",
  "categories": {
    "announcements": [{ "headline": "", "detail": "", "source": "", "url": "", "interest_match": false }],
    "research": [/* ... */],
    "industry": [/* ... */],
    "tools": [/* ... */],
    "policy": [/* ... */]
  },
  "trends": {
    "top_keywords": [{ "keyword": "", "count": 0 }],
    "observation": ""
  },
  "takeaways": [{ "title": "", "detail": "" }],
  "sources": [{ "title": "", "url": "" }],
  "charts": [{ "alt": "", "path": "" }],
  "frontmatter_tags": ["tag1", "tag2"]        // obsidian only
}
```

**Render command:**

```bash
echo '<report_data_json>' | node scripts/render.mjs --format <obsidian|markdown|newsletter>
```

| Format | Output Path |
|:-------|:------------|
| `obsidian` | `<vault>/AI-info/YYYY-MM-DD-AI-News.md` |
| `markdown` | `output/YYYY-MM-DD-AI-News.md` |
| `newsletter` | `output/YYYY-MM-DD-AI-Newsletter.md` |

The renderer handles all format-specific rules automatically (see
`templates/*.md` for documentation of each format's conventions):

- **Obsidian**: YAML frontmatter, `[!type]` callouts (4+ types), `==highlights==`, `![[image]]` wikilinks, `⭐` prefix for interest-matched articles
- **Markdown**: Standard `![alt](path)` images, `**bold**` emphasis, `> **Label:**` blockquotes, no Obsidian syntax
- **Newsletter**: Executive summary lead ("Today's Top 3"), bullet-point style, `[Read more]` links, no images

Missing or null fields are handled gracefully -- empty categories are skipped,
null images are omitted, and the output degrades cleanly.

**Output:** Formatted report string (written to stdout).

---

## Phase 6: Save & History

### Step 6.1: Save Report

```bash
mkdir -p <output_dir>/assets/
```

Write the report file to the resolved output path.

### Step 6.2: Record History

```bash
node scripts/history.mjs add --date YYYY-MM-DD --articles '<articles_json>'
```

Records reported article URLs and titles in `history.json` for future deduplication.

### Step 6.3: Open (Obsidian only)

```bash
open "obsidian://open?vault=<vault_name>&file=YYYY-MM-DD-AI-News"
```

**Output:** Saved file path, updated history.

---

## Additional Commands

### Trend Analysis

```bash
node scripts/history.mjs trends --days 7
```

Shows: most covered topics, recurring companies, emerging themes over the past N days.
Use this when the user asks for "AI trends", "what's been hot this week", etc.

### Cross-day Correlation

```bash
echo '<today_articles_json>' | node scripts/history.mjs correlate --days 7
```

Compares today's articles against history to find recurring topics, continuing stories,
new topics, and category shifts. Outputs JSON to stdout.
Use this during report generation (Phase 5) to enrich trend context.

### Clean History

```bash
node scripts/history.mjs clean --days 30
```

Removes history entries older than N days (default: 30).

---

## Customization Options

| Option | Choices | Default |
|:-------|:--------|:--------|
| Output format | `obsidian`, `markdown`, `newsletter` | `obsidian` |
| Focus area | All, Research only, Products/tools, Industry/funding, Specific companies | All |
| Depth level | Brief (headlines + 1 sentence), Standard, Deep (with analysis) | Standard |
| Time range | Last 24 hours, Last 3 days, Last week | 24 hours |
| Language | Chinese, English, Mixed | Chinese |
| Image generation | On (with API key), Off | On if key exists |

---

## Quality Checklist

- [ ] No duplicate stories across categories
- [ ] All items have timestamps (preferably today)
- [ ] Summaries are accurate and sourced (not hallucinated)
- [ ] Image embeds reference existing files (if images were generated)
- [ ] Frontmatter is valid YAML (obsidian format)
- [ ] `==highlights==` used for key terms
- [ ] History updated via `scripts/history.mjs add`
- [ ] Report matches the chosen template format

## Error Handling

| Error | Action |
|:------|:-------|
| `config/sources.json` missing | Use hardcoded default sources |
| `WebFetch` fails for a source | Skip source, continue with others |
| `WebSearch` returns no results | Expand date range, try alternate queries |
| `GEMINI_API_KEY` not set | Skip all image generation, notify user |
| Image generation fails | Skip image, continue report |
| `scripts/dedupe.mjs` not found | Fall back to manual dedup in prompt |
| `scripts/history.mjs` not found | Skip history tracking, warn user |
| Obsidian vault not found | Ask user for vault path |
| Paywalled content | Use available excerpt, note limitation |

## Automation

GitHub Actions workflow available at `.github/workflows/daily-news.yml`.
See `docs/automation.md` for setup instructions.

- Scheduled: Daily at 8:00 AM UTC
- Manual: Via workflow_dispatch with format and depth options
- Artifacts: Reports stored as GitHub Actions artifacts (30-day retention)
