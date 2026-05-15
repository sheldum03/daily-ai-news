<!--
  Template: Obsidian
  Status: REFERENCE ONLY — active rendering is handled by scripts/render.mjs
  Usage:  echo '<json>' | node scripts/render.mjs --format obsidian

  This file is kept as documentation of the Obsidian report format and its
  formatting rules. The render.mjs script implements these rules programmatically.

  Purpose: Obsidian-flavored Markdown report with callouts, wikilinks, frontmatter, and highlights.
  Output: Save as <VAULT>/AI-info/YYYY-MM-DD-AI-News.md
  Images: 1 cover image + 1-2 data chart images (3 max). Use ![[filename.jpg]] embeds.
-->

```markdown
---
title: Daily AI News Briefing
date: <YYYY-MM-DD>
tags:
  - ai-news
  - daily-briefing
  - <YEAR>
  - <DYNAMIC_TAG_1>
  - <DYNAMIC_TAG_2>
  - <DYNAMIC_TAG_3>
coverage: Last 48 hours
sources_count: <SOURCES_COUNT>
cssclasses:
  - wide-page
---

# Daily AI News Briefing

> [!info] <DATE_CN>
> **<ARTICLE_COUNT>** 篇文章 | **<SOURCES_COUNT>** 个信源 | 覆盖最近 **48 小时**

<!-- Cover image: one thematic illustration for the day's top story -->
![[<DATE>-cover.jpg]]

## 🔥 Major Announcements | 重大公告

> [!danger] 今日头条
> <TOP_HEADLINE_SUMMARY>

### <ANNOUNCEMENT_HEADLINE_1>

<ANNOUNCEMENT_DETAIL_1>

<!-- Use ==highlights== for key terms, numbers, product names -->

> [!example] <COMPARISON_TABLE_TITLE>
> | <COL_1> | <COL_2> | <COL_3> |
> |:--------|:--------|:--------|
> | <DATA>  | <DATA>  | <DATA>  |

> [!quote] Impact
> <IMPACT_STATEMENT_1>

### <ANNOUNCEMENT_HEADLINE_2>

<ANNOUNCEMENT_DETAIL_2>

> [!success] <MILESTONE_TITLE>
> <MILESTONE_DETAIL>

## 🔬 Research & Papers | 研究与论文

> [!tip] 本周研究焦点
> <RESEARCH_THEME_SUMMARY>

### <RESEARCH_HEADLINE_1>

<RESEARCH_DETAIL_1>

> [!abstract] 论文核心思路
> - **问题**：<PROBLEM_STATEMENT>
> - **方案**：<PROPOSED_SOLUTION>
> - **影响**：<POTENTIAL_IMPACT>

### <RESEARCH_HEADLINE_2>

<RESEARCH_DETAIL_2>

<!-- Chart image 1: data visualization for research or industry data -->
![[<DATE>-<CHART_NAME_1>.jpg]]

## 💰 Industry & Business | 行业与商业

### <BUSINESS_HEADLINE_1>

<BUSINESS_DETAIL_1>

> [!warning] <RISK_TITLE>
> <RISK_DETAIL>

### <BUSINESS_HEADLINE_2>

> [!note] <DATA_TABLE_TITLE>

| Metric   | <COMPANY_A> | <COMPANY_B> |
|:---------|:-----------:|:-----------:|
| <METRIC> | ==<VALUE>== | ==<VALUE>== |

### 本周融资全景

> [!example] 本周重要融资一览
> | 公司 | 轮次 | 金额 | 领域 |
> |:-----|:-----|:-----|:-----|
> | <COMPANY> | <ROUND> | <AMOUNT> | <SECTOR> |

<!-- Chart image 2 (optional): funding or market data chart -->
![[<DATE>-<CHART_NAME_2>.jpg]]

## 🛠 Tools & Applications | 工具与应用

> [!tip] 本周新工具
> <NEW_TOOLS_SUMMARY>

### <TOOL_HEADLINE_1>

<TOOL_DETAIL_1>

> [!note] <PRODUCT_COMPARISON_TITLE>

| Product   | Company   | Feature   | Competitor |
|:----------|:----------|:----------|:-----------|
| <DATA>    | <DATA>    | <DATA>    | <DATA>     |

### <TOOL_HEADLINE_2>

<TOOL_DETAIL_2>

## 🌍 Policy & Ethics | 政策与伦理

### <POLICY_HEADLINE_1>

<POLICY_DETAIL_1>

> [!warning] <REGULATION_TITLE>
> <REGULATION_DETAIL>

> [!danger] <CRITICAL_ISSUE_TITLE>
> <CRITICAL_ISSUE_DETAIL>

### <POLICY_HEADLINE_2>

<POLICY_DETAIL_2>

> [!question] <OPEN_QUESTION>
> <OPEN_QUESTION_DETAIL>

## 📈 Trends | 本周趋势

> [!tip] 热门关键词（过去 7 天）
> <TOP_KEYWORDS_WITH_COUNTS>

> [!note] 趋势观察
> <TREND_OBSERVATION_BASED_ON_HISTORY>
> <CATEGORY_SHIFT_NOTE>

> [!example] 📍 Recurring Topics | 反复出现的话题
> <RECURRING_TOPICS_LIST>
> <!-- Format each as: **keyword** — N 次出现，趋势：rising/stable/declining -->

> [!abstract] 🔗 Continuing Stories | 持续追踪
> <CONTINUING_STORIES_LIST>
> <!-- Format each as: **Today's title** ← related: "Prior title" (YYYY-MM-DD) -->

## 🎯 Key Takeaways | 今日要点

> [!abstract]+ 三大核心结论（点击展开详情）
>
> ### 1. <TAKEAWAY_1_TITLE>
> <TAKEAWAY_1_DETAIL>
>
> ### 2. <TAKEAWAY_2_TITLE>
> <TAKEAWAY_2_DETAIL>
>
> ### 3. <TAKEAWAY_3_TITLE>
> <TAKEAWAY_3_DETAIL>

> [!info] 关于本报告
> - **生成时间**：<YYYY-MM-DD>
> - **工具**：Claude Code + daily-ai-news skill
> - **数据来源**：<SOURCE_LIST>
> - **下次更新**：明天同一时间

%%
Generated on: <YYYY-MM-DD>
Tool: Claude Code + daily-ai-news skill
%%
```

## Formatting Rules

1. **Language**: Chinese (Simplified) for main body. Section headers use both English and Chinese. Technical terms, company names, product names stay in English.

2. **Callout variety**: Use at least 6 different callout types per report. Match type to content:
   - `[!danger]` — Breaking news, critical issues
   - `[!success]` — Milestones, achievements
   - `[!warning]` — Risks, concerns, controversies
   - `[!tip]` — Section introductions, useful insights
   - `[!info]` — Date header, report metadata
   - `[!note]` — Data tables, supplementary info
   - `[!abstract]` — Paper summaries, technical overview
   - `[!example]` — Comparison tables, case studies
   - `[!bug]` — Problems, issues, flaws
   - `[!question]` — Open questions, debates
   - `[!quote]` — Impact statements

3. **Highlights**: Use `==text==` for key numbers/amounts, important product/model names, and critical terms.

4. **Tables**: Aligned tables with headers. Center-align numeric data.

5. **Frontmatter tags**: Include 3-5 dynamic tags based on the day's major topics.

6. **Images**: Maximum 3 images total — 1 cover illustration + 1-2 data chart images. Use `![[filename.jpg]]` Obsidian embed syntax.
