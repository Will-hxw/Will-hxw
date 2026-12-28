"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProductiveCard = createProductiveCard;
const card_1 = require("./card");
const d3 = require("d3");
const d3Axis = require("d3-axis");
function createProductiveCard(chartData, theme, utcOffset, timeZone) {
    const title = timeZone
        ? `Commits (${timeZone})`
        : 'Commits ' + '(UTC ' + (utcOffset >= 0 ? '+' : '') + utcOffset.toFixed(2) + ')';
    const card = new card_1.Card(title, 340, 200, theme);
    const svg = card.getSVG();
    const chartWidth = card.width - 60;
    const chartHeight = 100;
    const bottomScaleBand = d3.scaleBand().range([0, chartWidth]).padding(0.1);
    const bottomAxis = d3Axis.axisBottom(bottomScaleBand);
    if (chartData.length != 24) {
        throw Error('productive time array size should be 24');
    }
    bottomScaleBand.domain(chartData.map(function (_, index, __) {
        return index;
    }));
    const yMax = Math.max(...chartData.map(function (d) {
        return d;
    }));
    const y = d3.scaleLinear().range([chartHeight, 0]);
    y.domain([0, yMax]);
    y.nice();
    const chartPanel = svg
        .append('g')
        .attr('color', theme.chart)
        .attr('transform', `translate(${(card.width - chartWidth) / 2 + 5},${card.yPadding / 2})`);
    const xAxis = bottomAxis.tickValues([0, 6, 12, 18, 23]);
    const g = chartPanel.append('g').attr('color', theme.text).attr('transform', `translate(0,${chartHeight})`);
    g.call(xAxis);
    g.select('.domain').attr('d', `M${0 - bottomScaleBand(1) + bottomScaleBand(0) + bottomScaleBand.bandwidth()},0.5H${chartWidth}.5`);
    chartPanel
        .append('g')
        .attr('color', theme.text)
        .attr('transform', `translate(${0 - bottomScaleBand(1) + bottomScaleBand(0) + bottomScaleBand.bandwidth()},0)`)
        .call(d3.axisLeft(y).ticks(5));
    chartPanel
        .selectAll('.bar')
        .data(chartData)
        .enter()
        .append('rect')
        .attr('class', 'bar')
        .style('--gpsc-i', (_, index) => String(index))
        .attr('fill', theme.chart)
        .attr('x', function (_, index) {
        return bottomScaleBand(index);
    })
        .attr('y', function (d) {
        return y(Number(d));
    })
        .attr('width', bottomScaleBand.bandwidth())
        .attr('height', function (d) {
        return chartHeight - y(Number(d));
    });
    chartPanel
        .append('g')
        .append('text')
        .text('per day hour')
        .attr('y', 130)
        .attr('x', 220)
        .style('fill', theme.text)
        .style('font-size', `10px`);
    return card.toString();
}
