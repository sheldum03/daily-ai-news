<!--
  Template: Standard Markdown
  Status: REFERENCE ONLY — active rendering is handled by scripts/render.mjs
  Usage:  echo '<json>' | node scripts/render.mjs --format markdown

  This file is kept as documentation of the standard Markdown report format and
  its formatting rules. The render.mjs script implements these rules programmatically.

  Purpose: Universal Markdown report for blogs, GitHub Pages, static sites, and any Markdown renderer.
  Output: Save as YYYY-MM-DD-AI-News.md
  Images: Standard ![alt](path) syntax. 1 cover + 1-2 charts max.
  Compatibility: No Obsidian-specific syntax — no callouts, no wikilinks, no ==highlights==.
-->

```markdown
# Daily AI News Briefing — <YYYY-MM-DD>

*<ARTICLE_COUNT> articles | <SOURCES_COUNT> sources | Covering the last 48 hours*

---

## TL;DR

- <TLDR_POINT_1>
- <TLDR_POINT_2>
- <TLDR_POINT_3>
- <TLDR_POINT_4>
- <TLDR_POINT_5>

---

![Daily AI News Cover](<COVER_IMAGE_PATH>)

## 🔥 Major Announcements | 重大公告

> **今日头条**: <TOP_HEADLINE_SUMMARY>

### <ANNOUNCEMENT_HEADLINE_1>

<ANNOUNCEMENT_DETAIL_1>

**Key data:**

| <COL_1> | <COL_2> | <COL_3> |
|:--------|:--------|:--------|
| <DATA>  | <DATA>  | <DATA>  |

**Why it matters:** <IMPACT_STATEMENT_1>

### <ANNOUNCEMENT_HEADLINE_2>

<ANNOUNCEMENT_DETAIL_2>

**Milestone:** <MILESTONE_DETAIL>

---

## 🔬 Research & Papers | 研究与论文

> **本周研究焦点**: <RESEARCH_THEME_SUMMARY>

### <RESEARCH_HEADLINE_1>

<RESEARCH_DETAIL_1>

**Paper summary:**
- **Problem**: <PROBLEM_STATEMENT>
- **Approach**: <PROPOSED_SOLUTION>
- **Impact**: <POTENTIAL_IMPACT>

### <RESEARCH_HEADLINE_2>

<RESEARCH_DETAIL_2>

![<CHART_ALT_TEXT_1>](<CHART_IMAGE_PATH_1>)

---

## 💰 Industry & Business | 行业与商业

### <BUSINESS_HEADLINE_1>

<BUSINESS_DETAIL_1>

> **Warning:** <RISK_DETAIL>

### <BUSINESS_HEADLINE_2>

| Metric   | <COMPANY_A> | <COMPANY_B> |
|:---------|:-----------:|:-----------:|
| <METRIC> | **<VALUE>** | **<VALUE>** |

### 本周融资全景

| 公司 | 轮次 | 金额 | 领域 |
|:-----|:-----|:-----|:-----|
| <COMPANY> | <ROUND> | <AMOUNT> | <SECTOR> |

![<CHART_ALT_TEXT_2>](<CHART_IMAGE_PATH_2>)

---

## 🛠 Tools & Applications | 工具与应用

> **本周新工具**: <NEW_TOOLS_SUMMARY>

### <TOOL_HEADLINE_1>

<TOOL_DETAIL_1>

| Product   | Company   | Feature   | Competitor |
|:----------|:----------|:----------|:-----------|
| <DATA>    | <DATA>    | <DATA>    | <DATA>     |

### <TOOL_HEADLINE_2>

<TOOL_DETAIL_2>

---

## 🌍 Policy & Ethics | 政策与伦理

### <POLICY_HEADLINE_1>

<POLICY_DETAIL_1>

> **Regulatory concern:** <REGULATION_DETAIL>

### <POLICY_HEADLINE_2>

<POLICY_DETAIL_2>

> **Open question:** <OPEN_QUESTION_DETAIL>

---

## 📈 Trends | 本周趋势

**热门关键词（过去 7 天）：** <TOP_KEYWORDS_WITH_COUNTS>

**趋势观察：** <TREND_OBSERVATION_BASED_ON_HISTORY>
<CATEGORY_SHIFT_NOTE>

### 📍 Recurring Topics | 反复出现的话题

<RECURRING_TOPICS_LIST>
<!-- Format each as: - **keyword** — N 次出现，趋势：rising/stable/declining -->

### 🔗 Continuing Stories | 持续追踪

<CONTINUING_STORIES_LIST>
<!-- Format each as: - **Today's title** ← related: "Prior title" (YYYY-MM-DD) -->

---

## 🎯 Key Takeaways | 今日要点

1. **<TAKEAWAY_1_TITLE>** — <TAKEAWAY_1_DETAIL>
2. **<TAKEAWAY_2_TITLE>** — <TAKEAWAY_2_DETAIL>
3. **<TAKEAWAY_3_TITLE>** — <TAKEAWAY_3_DETAIL>

---

## Sources

1. [<SOURCE_TITLE_1>](<SOURCE_URL_1>)
2. [<SOURCE_TITLE_2>](<SOURCE_URL_2>)
3. [<SOURCE_TITLE_3>](<SOURCE_URL_3>)
4. [<SOURCE_TITLE_4>](<SOURCE_URL_4>)
5. [<SOURCE_TITLE_5>](<SOURCE_URL_5>)
<!-- Add more sources as needed -->

---

*Generated on <YYYY-MM-DD> by Claude Code + daily-ai-news skill.*
*Data sources: <SOURCE_LIST>. Next update: tomorrow.*
```

## Formatting Rules

1. **Language**: Chinese (Simplified) for main body. Section headers use both English and Chinese. Technical terms, company names, product names stay in English.

2. **No Obsidian syntax**: Do not use callouts (`[!type]`), wikilinks (`[[note]]`), or highlights (`==text==`). Use standard Markdown only.

3. **Emphasis**: Use `**bold**` for key terms where Obsidian template would use `==highlights==`.

4. **Blockquotes**: Use `>` for important callouts, prefixed with a **bold label** (e.g., `> **Warning:**`).

5. **TL;DR**: Always include 3-5 bullet points at the top summarizing the day's most important stories.

6. **Sources**: Always include a numbered list of source links at the bottom of the report.

7. **Images**: Use standard `![alt](path)` syntax. Maximum 3 images — 1 cover + 1-2 data charts.

8. **Tables**: Standard Markdown tables with aligned headers. Use `**bold**` for emphasized values.
