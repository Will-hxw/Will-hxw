# Profile statistics · 统计口径

[English profile](../README.md) · [中文主页](../README.zh-CN.md)

These charts describe public activity. They are not measures of expertise. 图表仅描述公开活动，语言占比不代表熟练度。

## Coverage

- **Account.** GitHub GraphQL supplies the UTC registration date, followers, and public repositories owned by Will-hxw. The second repository count excludes forks. Received stars sum non-forks only. Project rows show each project's primary language, stars and forks.
- **Total Commits.** GitHub's public commit search count for `author:Will-hxw` across the available history. It can include copies of one commit in different repositories. The hourly chart deduplicates these copies. This is different from the GitHub calendar.
- **Contributed to.** GitHub's public `repositoriesContributedTo` count for commit, issue, pull request and repository contributions. GitHub controls its coverage. It is not an all-time list of uniquely maintained projects.
- **Collaboration.** PR and issue totals count publicly searchable authored items separately. External merges exclude repositories owned by Will-hxw. Merge rate divides merged PRs by all closed PRs, including merged ones. Open PRs are excluded. No closed PRs gives a dash.
- **Reviews.** Submitted public review records in the last 365 days, including comment-only reviews. Count distinct review IDs on PRs found by `reviewed-by:Will-hxw`. This is not a count of unique PRs or GitHub calendar review credits.
- **Rank.** A local port of [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats/blob/d650a91e4535387e8d9c67a90e8dbaa557d29ed4/src/calculateRank.js) in all-commits mode. It uses the above counts for commits, PRs, issues, reviews, stars and followers. The ring represents the formula score, not an official GitHub grade or a measured population percentile.
- **Calendar.** Sum GitHub's signed-out [contribution calendar](https://github.com/Will-hxw) by date from registration. Publicly shared anonymized counts may be included. No access to private repositories is required. The monthly area chart covers the past 365 days.
- **Languages.** Code size sums GitHub's language bytes on owned non-forks. Repository distribution counts each non-fork once by current primary language. Missing language information is unclassified. More than six categories are grouped into the top five and Others. Percentages are rounded independently.
- **Annual commits.** Count each public SHA once in the last 365 days by author timestamp in UTC+8.
- **Profile views.** [Komarev](https://github.com/antonkomarev/github-profile-views-counter) counts image hits from activation, subject to caching. It cannot measure unique people or historical visits.

## 中文说明

- 注册日期采用 UTC。公开仓库含 Fork，另列非 Fork 数量。获星统计本人非 Fork 公开仓库收到的星标。
- 总提交数采用 GitHub 公开搜索索引，可能含镜像重复项。提交时段图按 SHA 去重，采用作者时间和东八区自然日。
- PR 和 Issue 按本人公开创建的记录分开计数。外部合并排除本人名下的仓库。合并率为已合并数除以已结束数。评审统计近 365 天已提交的公开评审记录，含仅评论的评审。
- 参与仓库数采用 GitHub 公开贡献接口返回的范围。评级参考 GitHub Readme Stats 公式，使用本页数据，不属于 GitHub 官方评价。
- 累计贡献按未登录访客可见的日历计算，可能包含已公开的匿名计数。顶部面积图按月汇总近 365 天贡献。
- 语言图按非 Fork 仓库代码字节和主语言分别统计。没有主语言的仓库单独列出。
- 访问量从计数器启用时开始累计，受图片缓存影响，不是独立访客数。

## Reproduction and updates

Use Python 3.11+, Node.js 22 or 24, npm and an authenticated GitHub CLI with public access. Run from the repository root with a fresh destination outside the source tree.

```sh
npm ci --prefix scripts --ignore-scripts --no-audit --no-fund
python -B -m unittest discover -s tests -v
python -B scripts/generate.py ../profile-cards
```

Bootstrap the separate `generated` branch with the four shared charts and the `light/` and `dark/` project text directories before publishing the README. The scheduled workflow uses the repository token on main at 00:23 and 12:23 UTC+8, on generator changes or by manual dispatch. It commits only changed images after validation. A failed run leaves the preceding snapshot in place. Check the displayed date and workflow log if images become stale. The public calendar parser depends on GitHub's HTML and stops on incomplete years.

## Credits

The page uses the supplied photograph. Charts use the [GitHub Profile Summary Cards templates](https://github.com/vn7n24fzkq/github-profile-summary-cards/tree/013f426c6138c2ae6950be05416128a1b358a6d5/src/templates) and the upstream `react` theme. The templates run locally against one public snapshot. The profile uses the same contact address as the email link. The repository donut chart adds percentages and a total. The collaboration, rank and language bar use the same theme and card primitives.

The JavaScript under `scripts/summary` is compiled from that revision's `src/templates/{card,stats-card,profile-details-card,productive-time-card,donut-chart-card}.ts` and the imported theme and icon files. It is distributed under the [upstream MIT license](../scripts/summary/LICENSE) and [Octicons license](../scripts/summary/OCTICONS-LICENSE). To reproduce the CommonJS files with TypeScript 6, use the following options on the five templates, with the upstream `src` directory as `rootDir` and `scripts/summary` as `outDir`.

```text
--ignoreConfig --noCheck --skipLibCheck --target ES2022 --module commonjs --esModuleInterop false --ignoreDeprecations 6.0 --removeComments
```

### GitHub Readme Stats rank calculation

```text
MIT License

Copyright (c) 2020 Anurag Hazra

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
