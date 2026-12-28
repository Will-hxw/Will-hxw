<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-05-dark.svg">
  <img src="assets/header-05-light.svg" width="100%" alt="华晓蔚 · Xiaowei Hua · 浙江大学 · AI 基础设施、智能体系统与生成式操作系统">
</picture>

<p align="center">求知若饥，虚心若愚。 &nbsp; <em>“Stay hungry, stay foolish.”</em> — Steve Jobs</p>

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong> &nbsp; · &nbsp;
  <a href="mailto:xiaoweihuacqu@gmail.com">📧 邮箱</a> &nbsp; · &nbsp;
  <a href="https://xiaoweihua.cn">🌐 博客</a> &nbsp;
  <a href="https://github.com/antonkomarev/github-profile-views-counter"><img src="https://komarev.com/ghpvc/?username=Will-hxw&amp;label=Profile%20views&amp;color=486681&amp;style=flat-square" alt="Profile views" height="20" align="middle"></a>
</p>

- 🔭 我是**华晓蔚**，现为**浙江大学**计算机科学博士生，本科毕业于**重庆大学**计算机专业。
- 🔭 目前正在寻找 **AI 基础设施方向的科研助理（RA）机会**，重点关注后训练、强化学习和智能体系统。
- 🔭 **研究愿景** · 我的长期愿景是构建面向未来的智能计算基础设施，让人工智能能够持续学习、自主进化，并与人类协同拓展知识与科学发现的边界。

## 研究兴趣

- 🔬 **后训练与强化学习** · 集群中的训练与推理任务调度。
- 🔬 **智能体系统** · 运行时如何协调工具、记忆与执行过程。
- 🔬 **生成式操作系统** · 虚拟化、CXL 内存与异构硬件上的向量检索。

🔭 **研究原则** · 打牢基础，跟进研究前沿，从真实系统中发现问题。通过实验检验想法，在与社区的交流中持续改进。

## 代表项目

🔭 以下六个项目均由我担任核心负责人，主导设计与开发。

- <a href="https://github.com/Will-hxw/QQLore/stargazers"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Will-hxw/Will-hxw/generated/dark/qqlore.svg"><img align="right" width="196" src="https://raw.githubusercontent.com/Will-hxw/Will-hxw/generated/light/qqlore.svg" alt="QQLore · 主要语言、获星与派生数"></picture></a> [**QQLore**](https://github.com/Will-hxw/QQLore) — 检索聊天记录，生成可回溯到原始消息的简报。
- <a href="https://github.com/Will-hxw/drawio-diagram-builder/stargazers"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Will-hxw/Will-hxw/generated/dark/drawio-diagram-builder.svg"><img align="right" width="196" src="https://raw.githubusercontent.com/Will-hxw/Will-hxw/generated/light/drawio-diagram-builder.svg" alt="drawio-diagram-builder · 主要语言、获星与派生数"></picture></a> [**drawio-diagram-builder**](https://github.com/Will-hxw/drawio-diagram-builder) — 从论文和代码生成可编辑的 draw.io 图表。
- <a href="https://github.com/Will-hxw/parlance/stargazers"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Will-hxw/Will-hxw/generated/dark/parlance.svg"><img align="right" width="196" src="https://raw.githubusercontent.com/Will-hxw/Will-hxw/generated/light/parlance.svg" alt="Parlance · 主要语言、获星与派生数"></picture></a> [**Parlance**](https://github.com/Will-hxw/parlance) — 本地双语会议实时翻译、原声回听与 AI 辅助。

<details>
<summary>项目详情与使用过的技术</summary>

- 🚀 **QQLore** · 从聊天记录中提炼可追溯的简报。结合 BM25 和 BGE-M3 混合检索，通过 LangGraph 工作流核查证据并修正检索策略。存储与检索支持 Qdrant、PostgreSQL 和 SQLite。
- 🚀 **drawio-diagram-builder** · 让编程智能体从论文和代码生成可编辑的 draw.io 图表，通过渲染和截图检查逐步调整布局。用 Python 脚本处理 draw.io XML。
- 🚀 **Parlance** · 面向双语会议的本地桌面应用，支持实时翻译、原声回听、转写与 AI 辅助。React 前端通过 WebSocket 连接 FastAPI 后端。

**项目中使用过的工具与语言**

- 🛠️ **编程语言** · Python · C++ · TypeScript · JavaScript · SQL
- 🛠️ **AI 与智能体** · LangGraph · BGE-M3 · MCP · OpenAI-compatible APIs
- 🛠️ **后端与系统** · Node.js · FastAPI · Docker · CMake · RISC-V
- 🛠️ **数据与检索** · PostgreSQL · SQLite · MongoDB · Qdrant
- 🛠️ **前端** · React · Next.js · Vite
- 🛠️ **开发与科研** · Git · GitHub Actions · LaTeX · draw.io

</details>

### 社区与学术项目

- [**SysY Compiler**](https://github.com/Will-hxw/CQU-Compiler-Principles-SysY-Compiler) · 编译原理课程项目，将 SysY 编译为 RISC-V 汇编，并用 QEMU 验证。
- [**CQU-Beamer-LaTeXPPT**](https://github.com/Will-hxw/CQU-Beamer-LaTeXPPT) · 面向重庆大学学术报告与答辩的 LaTeX Beamer 模板。
- [**CQU-Rudang**](https://github.com/Will-hxw/cqu-rudang) · 重庆大学入党积极分子培训在线练习平台。

## 开源贡献 · 已合并的 PR

- **browser-use/browser-use** · 对调试日志中的敏感输入脱敏，移除不可达的 Schema 校验项 [#4736](https://github.com/browser-use/browser-use/pull/4736) · [#4734](https://github.com/browser-use/browser-use/pull/4734)
- **microsoft/vscode-pull-request-github** · 修复 VS Code 扩展中的目标分支查找逻辑 [#8698](https://github.com/microsoft/vscode-pull-request-github/pull/8698)
- **motherduckdb/mcp-server-motherduck** · 修复多语句 SQL 脚本执行问题 [#85](https://github.com/motherduckdb/mcp-server-motherduck/pull/85)
- **lgazo/drawio-mcp-server** · 修复 Claude Code 识别 MCP 工具时的兼容性问题 [#51](https://github.com/lgazo/drawio-mcp-server/pull/51)

[查看全部外部合并记录 ↗](https://github.com/search?q=author%3AWill-hxw+is%3Apr+is%3Amerged+is%3Apublic+-user%3AWill-hxw&type=pullrequests)

## 荣誉与奖项

- 🏆 **2025** · 国际大学生程序设计竞赛（ICPC）银奖
- 🏆 **2021** · 全国高中数学联赛江西赛区一等奖

## 精选文章

- [大模型服务优化：FlashAttention、PagedAttention、推测解码与 PD 解耦](https://xiaoweihua.cn/articles/u-QUkgSW5mcmE/llm-serving-flashattention-pagedattention-speculative-decoding-and-pd-disaggregation/)
- [长程 Agent 的 Harness 设计](https://xiaoweihua.cn/articles/Agent/harness-design-for-long-running-agents/)
- [RLVR 与推理模型后训练](https://xiaoweihua.cn/articles/u-TExNIFBvc3QtVHJhaW5pbmc/rlvr-and-reasoning-model-post-training/)

<details>
<summary>按专题浏览</summary>

- 📝 2026 · [我的方法论](https://xiaoweihua.cn/archive/#%E6%88%91%E7%9A%84%E6%96%B9%E6%B3%95%E8%AE%BA) — 从基本原理出发，构建学习和研究方法。
- 📝 2025 · [智能体系统](https://xiaoweihua.cn/archive/#Agent) — 推理、规划、工具调用与多智能体协作。
- 📝 2025 · [AI 基础设施](https://xiaoweihua.cn/archive/#AI%20Infra) — GPU、分布式训练、KV 缓存与大规模检索。
- 📝 2025 · [大模型后训练](https://xiaoweihua.cn/archive/#LLM%20Post-Training) — 指令微调、RLHF、RLAIF 与参数高效适配。
- 📝 2025 · [大模型架构与推理](https://xiaoweihua.cn/archive/#LLM%20Architecture%20&%20Reasoning) — Transformer、预训练、推理优化与缩放规律。

</details>

[全部文章 ↗](https://xiaoweihua.cn/archive/)

## GitHub 统计

<p align="center">
  <img width="640" src="https://github-readme-stats-eight-theta.vercel.app/api?username=Will-hxw&amp;line_height=20&amp;show_icons=true&amp;locale=en&amp;include_all_commits=true&amp;count_private=true" alt="GitHub 累计提交（含受限活动）、获星、PR、议题、参与仓库和评级">
</p>

<p align="center">
  <img width="640" src="https://github-readme-stats-eight-theta.vercel.app/api/top-langs?username=Will-hxw&amp;card_width=590&amp;show_icons=true&amp;locale=en&amp;layout=compact" alt="编程语言代码量分布">
</p>

<p align="center">
  <img width="640" src="https://raw.githubusercontent.com/Will-hxw/Will-hxw/generated/profile-details.svg" alt="个人资料与年度贡献">
</p>

<p align="center">
  <img width="651" src="https://raw.githubusercontent.com/Will-hxw/Will-hxw/generated/repo-time.svg" alt="仓库主语言与提交时段（UTC+8）">
</p>

<p align="center">
  <img width="640" src="https://raw.githubusercontent.com/Will-hxw/Will-hxw/generated/collaboration.svg" alt="协作统计与关注者">
</p>

<details>
<summary>公开与私有汇总 · 55 个仓库 · 111 个 PR · 29 个已合并 · 2026-12-29</summary>

<p align="center">
  <img width="640" src="./assets/account-2026-12-29.svg" alt="含私有仓库的语言分布、PR 与提交时段快照">
</p>

</details>
