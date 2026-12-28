// Use the upstream component templates directly. Only the inputs and extra
// metrics belong to this profile. See summary/ for the pinned upstream source.
const fs = require('node:fs');
const d3 = require('d3');
const { JSDOM } = require('jsdom');
const { Icon } = require('./summary/const/icon');
const { resolveTheme } = require('./summary/const/theme');
const { Card } = require('./summary/templates/card');
const { createDetailCard } = require('./summary/templates/profile-details-card');
const { createDonutChartCard } = require('./summary/templates/donut-chart-card');
const { createProductiveCard } = require('./summary/templates/productive-time-card');

// Match the white cards linked directly in both profile READMEs.
const theme = resolveTheme('default', {
  title: '#2f80ed', text: '#333333', background: '#fffefe',
  border: '#e4e2e2', icon: '#4c71f2', chart: '#539bf5',
});
const data = JSON.parse(fs.readFileSync(0, 'utf8'));
const numbers = new Intl.NumberFormat('en-US');
const colors = new Map(Object.entries({
  Python: '#E07924', TypeScript: '#3178c6', JavaScript: '#EACB39', TeX: '#3D6117',
  'C++': '#f34b7d', CSS: '#663399', PLpgSQL: '#8250DF', HTML: '#e34c26',
  Rust: '#dea584', Go: '#00ADD8', Others: '#8957e5', Unclassified: '#8b949e',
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

function collaboration() {
  const card = new Card('Collaboration', 700, 126, theme);
  const svg = card.getSVG();
  svg.append('g').attr('fill', theme.icon).attr('transform', 'translate(370,-15)').html(Icon.PEOPLE);
  text(svg, 394, -2, 'Followers ' + numbers.format(data.followers));
  text(svg, 670, -2, 'Updated ' + data.today + ' · UTC+8', 12, 'end', '#57606a');
  const rows = [
    [Icon.MERGE, 'Merged PRs', numbers.format(data.merged)],
    [Icon.PR, 'Merge rate (closed PRs)', data.rate],
    [Icon.CODE_REVIEW, 'Reviews (365 days)', numbers.format(data.reviews)],
    [Icon.LINK, 'External merges', numbers.format(data.external)],
  ];
  rows.forEach(([icon, label, value], i) => {
    const x = 30 + (i % 2) * 340;
    const y = 31 + Math.floor(i / 2) * 30;
    svg.append('g').attr('fill', theme.icon).attr('transform', 'translate(' + x + ',' + (y - 13) + ')').html(icon);
    text(svg, x + 24, y, label);
    text(svg, x + 300, y, value, 15, 'end');
  });
  return card.toString();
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
  legend.attr('transform', 'translate(22,0)');
  const rows = legend.selectAll('text').nodes();
  const keys = legend.selectAll('rect').nodes();
  const step = items.length > 5 ? 21 : 25.2;
  items.forEach((item, i) => {
    const y = 81 + (i - (items.length - 1) / 2) * step;
    keys[i].setAttribute('y', y - 12);
    rows[i].setAttribute('y', y);
    text(legend, 141, y, d3.format('.1%')(item.value), 13, 'end');
  });
  text(d3.select(root), 230, 125, numbers.format(total), 16, 'middle');
  return root.outerHTML;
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

function languages(pairs) {
  const card = new Card('My Programming Languages', 700, 180, theme);
  const svg = card.getSVG();
  const total = d3.sum(pairs, d => d[1]);
  let x = 30;
  languageItems(pairs).forEach(({name, value, color}, i) => {
    const width = 640 * value / total;
    svg.append('rect').attr('x', x).attr('y', 15).attr('width', width)
      .attr('height', 11).attr('fill', color).attr('stroke', theme.background);
    x += width;
    const col = 35 + (i % 2) * 320;
    const y = 55 + Math.floor(i / 2) * 28;
    svg.append('circle').attr('cx', col).attr('cy', y - 5).attr('r', 6).attr('fill', color);
    text(svg, col + 15, y, name + ' (' + value.toFixed(2) + '%)');
  });
  return card.toString();
}

// Unmodified GitHub Readme Stats ranking function. See docs/statistics.md.
function stats() {
  const { calculateRank } = require('./calculateRank.mjs');
  const r = data.ranking;
  const rank = calculateRank({ ...r, followers: data.followers, all_commits: true });
  if (!rank.level || !Number.isFinite(rank.percentile)) throw new Error('Invalid rank');
  const card = new Card('My GitHub Statistics', 700, 226, theme);
  const svg = card.getSVG();
  const rows = [
    [Icon.STAR, 'Total Stars:', r.stars],
    [Icon.COMMIT, 'Total Commits:', r.commits],
    [Icon.PR, 'Total PRs:', r.prs],
    [Icon.ISSUE, 'Total Issues:', r.issues],
    [Icon.REPOS, 'Contributed to:', r.contributed],
  ];
  rows.forEach(([icon, name, value], i) => {
    const y = 34 + i * 30;
    svg.append('g').attr('fill', theme.icon).attr('transform', 'translate(30,' + (y-13) + ')').html(icon);
    const row = svg.append('g').style('font-weight', 600);
    text(row, 56, y, name, 17);
    text(row, 248, y, numbers.format(value), 17);
  });
  const ring = svg.append('g').attr('transform', 'translate(548,78)');
  for (const color of ['#d6e5fb', '#539bf5']) {
    ring.append('circle').attr('r', 54).attr('fill', 'none').attr('stroke', color).attr('stroke-width', 7);
  }
  ring.select('circle:last-child').attr('pathLength', 100).attr('transform', 'rotate(-90)')
    .attr('stroke-linecap', 'round').attr('stroke-dasharray', (100 - rank.percentile) + ' 100');
  text(ring.append('g').style('font-weight', 600), 0, 12, rank.level, 36, 'middle');
  return card.toString();
}

const cards = {
  stats: stats(),
  'profile-details': profile(),
  'repo-time': pair(donut('Top Languages by Repo', data.counts, data.originals),
    createProductiveCard(data.hours, theme, 8)),
  'collaboration': collaboration(),
};
if (data.languages) cards.languages = languages(data.languages);
process.stdout.write(JSON.stringify(cards));
