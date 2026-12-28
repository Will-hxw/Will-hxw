"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDetailCard = createDetailCard;
const card_1 = require("./card");
const d3 = require("d3");
function createDetailCard(title, userDetails, contributionsData, theme, chartCaption = 'contributions in the last year') {
    const extraTitleLines = Math.max(0, title.split('\n').length - 1);
    const card = new card_1.Card(title, 700, 200 + extraTitleLines * card_1.TITLE_LINE_HEIGHT, theme);
    const svg = card.getSVG();
    const panel = svg.append('g').attr('transform', `translate(30,30)`);
    const labelHeight = 14;
    panel
        .selectAll(null)
        .data(userDetails)
        .enter()
        .append('g')
        .attr('class', 'gpsc-item')
        .style('--gpsc-i', d => String(d.index))
        .append('g')
        .attr('transform', d => {
        const y = labelHeight * d.index * 2;
        return `translate(0,${y})`;
    })
        .attr('width', labelHeight)
        .attr('height', labelHeight)
        .attr('fill', theme.icon)
        .html(d => d.icon);
    panel
        .selectAll(null)
        .data(userDetails)
        .enter()
        .append('text')
        .text(d => {
        return d.value;
    })
        .attr('x', labelHeight * 1.5)
        .attr('y', d => labelHeight * d.index * 2 + labelHeight)
        .attr('class', 'gpsc-item')
        .style('--gpsc-i', d => String(d.index))
        .style('fill', theme.text)
        .style('font-size', `${labelHeight}px`);
    const lineChartData = [];
    const formatter = d3.timeFormat('%Y-%m');
    for (const data of contributionsData) {
        const formatDate = formatter(data.date);
        data.date = new Date(`${formatDate}-01`);
        const lastIndex = lineChartData.length - 1;
        if (lineChartData.length == 0 || lineChartData[lastIndex].date.getTime() !== data.date.getTime()) {
            lineChartData.push({
                contributionCount: data.contributionCount,
                date: data.date
            });
        }
        else {
            lineChartData[lastIndex].contributionCount += data.contributionCount;
        }
    }
    const chartRightMargin = 30;
    const chartWidth = card.width - 2 * card.xPadding - chartRightMargin - 230;
    const extraTitleHeight = extraTitleLines * card_1.TITLE_LINE_HEIGHT;
    const chartHeight = card.height - extraTitleHeight - 2 * card.yPadding - 10;
    const x = d3.scaleTime().range([0, chartWidth]);
    x.domain(d3.extent(lineChartData, function (d) {
        return d.date;
    }));
    const yMax = Math.max.apply(Math, lineChartData.map(function (o) {
        return o.contributionCount;
    }));
    const y = d3.scaleLinear().range([chartHeight, 0]);
    y.domain([0, yMax]);
    y.nice();
    const valueline = d3
        .area()
        .x(function (d) {
        return x(d.date);
    })
        .y0(y(0))
        .y1(function (d) {
        return y(d.contributionCount);
    })
        .curve(d3.curveMonotoneX);
    const chartPanel = svg
        .append('g')
        .attr('color', theme.chart)
        .attr('transform', `translate(${card.width - chartWidth - card.xPadding + 5},10)`);
    const REVEAL_CLIP_ID = 'gpsc-reveal-clip';
    const revealWidth = chartWidth + chartRightMargin;
    chartPanel
        .append('clipPath')
        .attr('id', REVEAL_CLIP_ID)
        .append('rect')
        .attr('class', 'gpsc-reveal')
        .attr('x', -chartRightMargin)
        .attr('y', 0)
        .attr('width', revealWidth)
        .attr('height', chartHeight)
        .style('--gpsc-w', `${revealWidth}px`)
        .style('--gpsc-i', String(userDetails.length));
    chartPanel
        .append('g')
        .attr('clip-path', `url(#${REVEAL_CLIP_ID})`)
        .attr('class', 'gpsc-chart')
        .style('--gpsc-i', String(userDetails.length))
        .append('path')
        .data([lineChartData])
        .attr('transform', `translate(${-chartRightMargin},0)`)
        .attr('stroke', theme.chart)
        .attr('fill', theme.chart)
        .attr('opacity', 1)
        .attr('d', valueline);
    const xAxis = d3
        .axisBottom(x)
        .tickFormat(d3.timeFormat('%y/%m'))
        .tickValues(lineChartData
        .filter((_, i) => {
        return i % 2 === 0;
    })
        .map(d => {
        return d.date;
    }));
    chartPanel
        .append('g')
        .attr('color', theme.text)
        .attr('transform', `translate(${-chartRightMargin},${chartHeight})`)
        .call(xAxis);
    chartPanel
        .append('g')
        .attr('color', theme.text)
        .attr('transform', `translate(${chartWidth - chartRightMargin},0)`)
        .call(d3.axisRight(y).ticks(8));
    const titleIsTall = title.includes('\n') || title.length > 30;
    chartPanel
        .append('g')
        .append('text')
        .text(chartCaption)
        .attr('y', titleIsTall ? 140 : -15)
        .attr('x', 230)
        .style('fill', theme.text)
        .style('font-size', `10px`);
    return card.toString();
}
