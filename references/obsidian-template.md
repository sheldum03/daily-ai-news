# Obsidian Markdown Template

Use this template for the final AI news report. Key formatting features:
- **Frontmatter**: YAML properties with tags, date, metadata
- **Callouts**: Diverse types (`[!danger]`, `[!success]`, `[!warning]`, `[!tip]`, `[!info]`, `[!note]`, `[!abstract]`, `[!example]`, `[!bug]`, `[!question]`, `[!quote]`)
- **Foldable callouts**: Use `+` or `-` for expandable sections
- **Highlights**: Use `==text==` for key terms, numbers, names
- **AI-generated chart images**: Use `![[<date>-<chart-name>.jpg]]` embeds instead of Mermaid code blocks
- **Tables**: Aligned tables with `:-----|:-----:` syntax
- **Image embeds**: Use `![[filename.jpg]]` for all illustrations and charts
- **Wikilinks**: Use `[[note]]` for cross-references where appropriate

````markdown
---
title: Daily AI News Briefing
date: <YYYY-MM-DD>
tags:
  - ai-news
  - daily-briefing
  - <year>
  - <dynamic-tag-1>
  - <dynamic-tag-2>
  - <dynamic-tag-3>
coverage: Last 48 hours
sources_count: <N>+
cssclasses:
  - wide-page
---

# Daily AI News Briefing

> [!info] <Date in Chinese: YYYY 年 M 月 D 日 星期X>
> **<N>+** 篇文章 | **<N>+** 个信源 | 覆盖最近 **48 小时**

![[<date>-announcements.jpg]]

---

## 🔥 Major Announcements | 重大公告

> [!danger] 今日头条
> <One-line summary of the biggest news>

### <Headline 1>

<Detailed summary paragraph with ==key terms highlighted==>

> [!example] <Comparison or data table title>
> | Column 1 | Column 2 | Column 3 |
> |:---------|:---------|:---------|
> | Data     | Data     | Data     |

> [!quote] Impact
> <Why this matters>

---

### <Headline 2>

<Detailed summary with highlights>

> [!success] <Milestone or achievement>
> <Key detail>

---

## 🔬 Research & Papers | 研究与论文

![[<date>-research.jpg]]

> [!tip] 本周研究焦点
> <One-line research theme summary>

### <Research Headline 1>

<Detailed summary>

> [!abstract] 论文核心思路
> - **问题**：<problem statement>
> - **方案**：<proposed solution>
> - **影响**：<potential impact>

---

### <Research Headline 2>

<Summary with AI-generated chart image where appropriate>

![[<date>-<chart-name>.jpg]]

---

## 💰 Industry & Business | 行业与商业

![[<date>-industry.jpg]]

### <Business Headline 1>

<Detailed summary>

> [!warning] <Risk or concern>
> <Detail about the concern>

---

### <Business Headline 2>

> [!note] <Data table title>

| Metric | Company A | Company B |
|:-------|:---------:|:---------:|
| Data   | ==value== | ==value== |

---

### 本周融资全景

![[<date>-data.jpg]]

![[<date>-funding-bars.jpg]]

> [!example] 本周重要融资一览
| ... | ... | ... |

![[<date>-funding-pie.jpg]]

---

## 🛠 Tools & Applications | 工具与应用

![[<date>-tools.jpg]]

> [!tip] 本周新工具
> <Summary of notable new tools>

### <Tool Headline 1>

> [!note] <Product comparison>

| Product | Company | Feature | Competitor |
|:--------|:--------|:--------|:-----------|
| Data    | Data    | Data    | Data       |

---

## 🌍 Policy & Ethics | 政策与伦理

![[<date>-policy.jpg]]

### <Policy Headline>

> [!warning] <Regulation concern>
> <Detail>

![[<date>-regulation.jpg]]

> [!danger] <Critical issue>
> <Detail>

---

## 🎯 Key Takeaways | 今日要点

![[<date>-takeaways.jpg]]

> [!abstract]+ 三大核心结论（点击展开详情）
>
> ### 1. <Takeaway 1 title>
> <Detailed explanation with ==key highlights==>
>
> ### 2. <Takeaway 2 title>
> <Detailed explanation with ==key highlights==>
>
> ### 3. <Takeaway 3 title>
> <Detailed explanation with ==key highlights==>

---

> [!info] 关于本报告
> - **生成时间**：<YYYY-MM-DD>
> - **工具**：Claude Code + daily-ai-news skill
> - **数据来源**：<Source list>
> - **下次更新**：明天同一时间

%%
Generated on: <YYYY-MM-DD>
Tool: Claude Code + daily-ai-news skill
%%
````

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
