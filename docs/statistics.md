# Profile statistics · 统计口径

[English profile](../README.md) · [中文主页](../README.zh-CN.md)

The live cards show public activity and any anonymous totals shared on the GitHub calendar. The dated snapshot includes private aggregates.

## Data sources

- **My GitHub Statistics.** The local renderer uses the [unmodified GitHub Readme Stats ranking function](https://github.com/anuraghazra/github-readme-stats/blob/d650a91e4535387e8d9c67a90e8dbaa557d29ed4/src/calculateRank.js) under the [MIT license](../scripts/github-readme-stats-LICENSE). GitHub Actions supplies public all-time commit search results, PRs, issues, stars, followers and the GitHub review contribution count for the last year. The function runs with `all_commits: true`. GitHub does not assign this grade. The public reviews shown in Collaboration use a different definition below.
- [My Programming Languages](https://github-readme-stats-eight-theta.vercel.app/api/top-langs?username=Will-hxw&card_width=590&show_icons=true&locale=en&layout=compact) shows the provider's language percentages. They reflect its repository selection and can differ from the primary-language donut chart.

The language provider receives only a public username. The scheduled job renders its percentages with a high-contrast palette and keeps the previous language card if the provider is unavailable.

## Coverage

- **Account.** GitHub GraphQL supplies the UTC registration date, followers, and public repositories owned by Will-hxw. The second repository count excludes forks. Project rows show each project's primary language, stars and forks.
- **Collaboration.** PR and issue totals count publicly searchable authored items separately. External merges exclude repositories owned by Will-hxw. Merge rate divides merged PRs by all closed PRs, including merged ones. Open PRs are excluded. No closed PRs gives a dash.
- **Reviews.** Submitted public review records in the last 365 days, including comment-only reviews. Count distinct review IDs on PRs found by `reviewed-by:Will-hxw`. This is not a count of unique PRs or GitHub calendar review credits.
- **Calendar.** Sum GitHub's signed-out [contribution calendar](https://github.com/Will-hxw) by date from registration. Publicly shared anonymized counts may be included. No access to private repositories is required. The monthly area chart covers the past 365 days.
- **Languages.** Repository distribution counts each non-fork once by current primary language. Missing language information is unclassified. More than six categories are grouped into the top five and Others. Percentages are rounded independently.
- **Annual commits.** Count each public SHA once in the last 365 days by author timestamp in UTC+8.
- **Profile views.** [Komarev](https://github.com/antonkomarev/github-profile-views-counter) counts image hits from activation, subject to caching. It cannot measure unique people or historical visits.

## 中文说明

- 评级由 GitHub Readme Stats 原版函数根据公开数据计算，采用历史公开提交搜索数及 GitHub 近一年评审贡献数。评级不代表 GitHub 官方评价。语言横条图保留原服务百分比，改用高对比度配色。
- 其余统计由 GitHub Actions 定时生成。注册日期采用 UTC，公开仓库含 Fork，另列非 Fork 数量。语言环图按非 Fork 仓库的主语言计数。
- 近 365 天的公开提交时段图按 SHA 去重，采用东八区作者时间。
- 合并率为已合并 PR 数除以已结束 PR 数。外部合并排除本人名下的仓库。评审统计近 365 天提交的公开评审记录，含仅评论的评审。
- 累计贡献按未登录访客可见的日历计算，可能含已公开的匿名计数。面积图按月汇总近 365 天贡献。
- 访问量从计数器启用时开始累计，受图片缓存影响，不是独立访客数。

## Public + private · 2026-12-29

The dated snapshot is fixed at the date shown. It includes owned public and private repositories. Both language charts exclude forks. The bar sums language bytes and the donut counts primary languages. PRs include authored public and accessible private PRs. The merge rate uses closed PRs (29 of 109). The hourly chart groups searchable author commits across both visibility levels by UTC+8 hour, counting each SHA once. Only aggregates are published.

全账户卡为一次性快照。仓库总数含 Fork，两张语言图均排除 Fork。PR 含公开及账户可见的私有记录，合并率以已结束的 PR 为分母。提交时段按可检索的历史提交去重后统计。其余卡片仍独立更新。

## Reproduction and updates

Use Python 3.11+, Node.js 22 or 24, npm and an authenticated GitHub CLI with public access. Run from the repository root with a fresh destination outside the source tree.

```sh
node --version  # Node 24
npm ci --prefix scripts --ignore-scripts --no-audit --no-fund
python -B -m unittest discover -s tests -v
python -B scripts/generate.py ../profile-cards
```

Bootstrap the separate `generated` branch with the five shared charts and the `light/` and `dark/` project text directories before publishing the README. The scheduled workflow uses the repository token on main at 00:23 and 12:23 UTC+8, on generator changes or by manual dispatch. It commits only changed images after validation. A failed run leaves the preceding snapshot in place. Check the displayed date and workflow log if images become stale. The public calendar parser depends on GitHub's HTML and stops on incomplete years.

## Credits

The page uses the supplied photograph. Charts use the [GitHub Profile Summary Cards templates](https://github.com/vn7n24fzkq/github-profile-summary-cards/tree/013f426c6138c2ae6950be05416128a1b358a6d5/src/templates) with a white background and blue accents. The templates run locally against one public snapshot. The profile uses the same contact address as the email link. The repository donut chart adds percentages and a total. The collaboration card uses the same theme and card primitives.

The JavaScript under `scripts/summary` is compiled from that revision's `src/templates/{card,stats-card,profile-details-card,productive-time-card,donut-chart-card}.ts` and the imported theme and icon files. It is distributed under the [upstream MIT license](../scripts/summary/LICENSE) and [Octicons license](../scripts/summary/OCTICONS-LICENSE). To reproduce the CommonJS files with TypeScript 6, use the following options on the five templates, with the upstream `src` directory as `rootDir` and `scripts/summary` as `outDir`.

```text
--ignoreConfig --noCheck --skipLibCheck --target ES2022 --module commonjs --esModuleInterop false --ignoreDeprecations 6.0 --removeComments
```
