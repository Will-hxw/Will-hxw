// Use the upstream component templates directly. Only the inputs and extra
// metrics belong to this profile. See summary/ for the pinned upstream source.
const fs = require('node:fs');
const d3 = require('d3');
const { JSDOM } = require('jsdom');
const { Icon } = require('./summary/const/icon');
const { resolveTheme } = require('./summary/const/theme');
const { Card } = require('./summary/templates/card');
const { createDetailCard } = require('./summary/templates/profile-details-card');
const { createStatsCard } = require('./summary/templates/stats-card');
const { createDonutChartCard } = require('./summary/templates/donut-chart-card');
const { createProductiveCard } = require('./summary/templates/productive-time-card');

const theme = resolveTheme('react');
const data = JSON.parse(fs.readFileSync(0, 'utf8'));
const numbers = new Intl.NumberFormat('en-US');
const colors = new Map(Object.entries({
  Python: '#3572A5', TypeScript: '#3178c6', JavaScript: '#f1e05a', TeX: '#3D6117',
  'C++': '#f34b7d', CSS: '#663399', PLpgSQL: '#336790', HTML: '#e34c26',
  Rust: '#dea584', Go: '#00ADD8', Others: '#8b949e', Unclassified: '#8b949e',
}));

function text(panel, x, y, value, size = 14, anchor = 'start', fill = theme.text) {
  panel.append('text').attr('x', x).attr('y', y).attr('text-anchor', anchor)
    .style('font-size', size + 'px').style('fill', fill).text(value);
}

function indexed(rows) {
  return rows.map(([icon, name, value], index) => ({ index, icon, name, value }));
}

function profile() {
  const details = indexed([
    [Icon.GITHUB, 'Contributions', numbers.format(data.total) + ' Contributions on GitHub'],
    [Icon.REPOS, 'Repos', data.repos + ' Public Repos · ' + data.originals + ' Non-fork'],
    [Icon.CLOCK, 'Joined', 'Joined GitHub ' + data.joined],
    [Icon.EMAIL, 'Email', 'xiaoweihuacqu@gmail.com'],
  ]);
  const days = data.year.map(([day, contributionCount]) => ({ date: new Date(day), contributionCount }));
  return createDetailCard('Will-hxw (Xiaowei Hua)', details, days, theme,
    numbers.format(d3.sum(days, day => day.contributionCount)) + ' contributions in 365 days');
}

function stats() {
  return createStatsCard('Stats', indexed([
    [Icon.STAR, 'Total Stars:', data.stars],
    [Icon.COMMIT, 'Total Commits:', data.commits],
    [Icon.PULL_REQUEST, 'Total PRs:', data.prs],
    [Icon.ISSUE, 'Total Issues:', data.issues],
    [Icon.REPOS, 'Contributed to:', data.contributed],
  ]), theme);
}

function collaboration() {
  const svg = createStatsCard('Collaboration', indexed([
    [Icon.PEOPLE, 'Followers:', data.followers],
    [Icon.MERGE, 'Merged PRs:', data.merged],
    [Icon.PR, 'Merge rate:', data.rate],
    [Icon.CODE_REVIEW, 'Reviews (1y):', data.reviews],
    [Icon.LINK, 'Ext. merges:', data.external],
  ]), theme);
  const root = new JSDOM(svg, {contentType: 'image/svg+xml'}).window.document.documentElement;
  const holder = d3.select(root).select('g[transform="translate(220,20)"]');
  holder.selectAll('*').remove();
  const [grade, score] = data.rank;
  const length = 2 * Math.PI * 38;
  for (const [color, ratio] of [[theme.title, 1], [theme.chart, score]]) {
    holder.append('circle').attr('cx', 47).attr('cy', 42).attr('r', 38)
      .attr('fill', 'none').attr('stroke', color).attr('stroke-opacity', ratio === 1 ? 0.18 : 1)
      .attr('stroke-width', 6).attr('stroke-dasharray', ratio * length + ' ' + length)
      .attr('transform', 'rotate(-90 47 42)');
  }
  text(holder, 47, 52, grade, 30, 'middle');
  text(holder, 47, 105, 'Overall rank', 13, 'middle');
  return root.outerHTML;
}

function languageItems(pairs) {
  return pairs.map(([name, value], i) => ({
    name, value, color: colors.get(name) || d3.schemeTableau10[i],
  }));
}

function donut(title, pairs, total) {
  const items = languageItems(pairs);
  if (!items.length) {
    const empty = new Card(title, 340, 200, theme);
    text(empty.getSVG(), 30, 60, 'No activity this year');
    return empty.toString();
  }
  const svg = createDonutChartCard(title, items, theme);
  const root = new JSDOM(svg, {contentType: 'image/svg+xml'}).window.document.documentElement;
  // Keep the original chart, reserving one extra legend column for percentages.
  const legend = d3.select(root).select('g[transform="translate(40,0)"]');
  legend.attr('transform', 'translate(26,0)');
  const rows = legend.selectAll('text').nodes();
  const keys = legend.selectAll('rect').nodes();
  const step = items.length > 5 ? 21 : 25.2;
  items.forEach((item, i) => {
    const y = 81 + (i - (items.length - 1) / 2) * step;
    keys[i].setAttribute('y', y - 12);
    rows[i].setAttribute('y', y);
    text(legend, 136, y, d3.format('.1%')(item.value), 13, 'end');
  });
  text(d3.select(root), 230, 125, numbers.format(total), 16, 'middle');
  return root.outerHTML;
}

function codeSize() {
  const card = new Card('Top Languages by Code Size', 700, 158, theme);
  const svg = card.getSVG();
  text(svg, 670, -2, 'Updated ' + data.today + ' · UTC+8', 12, 'end');
  let left = 30;
  languageItems(data.sizes).forEach(({name, value, color}, i) => {
    const x = 30 + (i % 3) * 218;
    const y = 65 + Math.floor(i / 3) * 27;
    svg.append('rect').attr('x', left).attr('y', 20).attr('width', value * 640)
      .attr('height', 14).attr('fill', color);
    left += value * 640;
    svg.append('rect').attr('x', x).attr('y', y-12).attr('width', 13)
      .attr('height', 13).attr('fill', color);
    text(svg, x+18, y, name + '  ' + d3.format('.1%')(value));
  });
  return card.toString();
}

// Pair native 340x200 SVGs without stretching or stacking in narrower profile columns.
function pair(a, b) {
  const root = new JSDOM('<svg xmlns="http://www.w3.org/2000/svg" width="700" height="200" viewBox="0 0 700 200"/>',
    {contentType: 'image/svg+xml'}).window.document.documentElement;
  root.innerHTML = a + b;
  root.children[0].setAttribute('x', 6);
  root.children[1].setAttribute('x', 354);
  return root.outerHTML;
}

const cards = {
  'profile-details': profile(),
  'stats-repos': pair(stats(), donut('Top Languages by Repo', data.counts, data.originals)),
  'collaboration-time': pair(collaboration(), createProductiveCard(data.hours, theme, 8)),
  'code-size': codeSize(),
};
process.stdout.write(JSON.stringify(cards));
