# Chart Image Prompts for nano-banana-pro

Do NOT use Mermaid code blocks. Instead, generate chart and diagram images using nano-banana-pro by describing the chart content in Chinese as the prompt.

Core principle: Take the data, labels, and structural relationships that would go into a Mermaid diagram, and write them directly as a Chinese-language prompt for nano-banana-pro. Let the model generate its own clean, minimal infographic style — do NOT ask it to mimic Mermaid rendering.

## Chart Types and Prompt Patterns

### 1. Flowcharts

Describe nodes and arrows in Chinese:

```
Prompt: "简约漂亮的流程图: AlphaFold(蛋白质结构预测, 诺贝尔奖) 箭头指向 AlphaGenome(基因组学, 全面开源), AlphaGenome 分别箭头指向 癌症研究、神经退行性疾病、传染病研究。绿色蓝色橙色配色，白色背景，现代简约信息图风格"
```

### 2. Pie Charts

Describe segments with percentages in Chinese:

```
Prompt: "简约漂亮的饼图: 本周融资领域分布。AI/AGI 35%, 自动驾驶/机器人 30%, 医疗健康AI 15%, 基础设施 12%, 其他 8%。五个彩色扇区，白色背景，现代简约数据可视化风格"
```

### 3. Bar/Comparison Charts

Describe data points in Chinese:

```
Prompt: "简约漂亮的信息图，巨型融资（亿美元）: 5个彩色方块分别标注 xAI 200亿, Waymo 160亿(自动驾驶), Skild AI 14亿(机器人大脑), Waabi 7.5亿(自动驾驶卡车), Zipline 6亿(无人机配送)。粉色紫色蓝色青色橙色配色，白色背景，现代简约数据可视化风格"
```

### 4. Regional/Structural Maps

Describe regions and relationships in Chinese:

```
Prompt: "简约流程图: AI监管三大战场。左边美国(加州AI安全法与特朗普行政令冲突), 中间欧盟(EU AI Act全面执行), 右边中国(网络安全新法)。绿色橙色紫色红色配色，白色背景，简约信息图"
```

## Prompt Guidelines

- **Always use Chinese** for labels and descriptions
- **Specify colors**: e.g., "绿色蓝色橙色配色" or "粉色紫色蓝色青色橙色"
- **Specify background**: "白色背景" (white background) for clean look
- **Specify style**: "现代简约信息图风格" or "简约数据可视化风格"
- **Keep prompts concise**: If too long (>200 chars), the model may fail — simplify by reducing detail
- **Include structure keywords**: "箭头指向" (arrow to), "分别" (respectively), "左边/中间/右边" (left/center/right)

## Typical Charts Per Report

Aim for 3-5 chart images per report:

- 1 flowchart for research/technology relationships
- 1 bar chart or infographic for funding data
- 1 pie chart for distribution data
- 1 structural map for policy/regulation landscape
- (optional) 1 timeline or comparison chart
