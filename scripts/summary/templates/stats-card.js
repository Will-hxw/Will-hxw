"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createStatsCard = createStatsCard;
const card_1 = require("./card");
const icon_1 = require("../const/icon");
function createStatsCard(title, statsData, theme, hideLogo = false) {
    const card = new card_1.Card(title, hideLogo ? 250 : 340, 200, theme);
    const svg = card.getSVG();
    const panel = svg.append('g').attr('transform', `translate(30,20)`);
    const labelHeight = 14;
    panel
        .selectAll(null)
        .data(statsData)
        .enter()
        .append('g')
        .attr('class', 'gpsc-item')
        .style('--gpsc-i', d => String(d.index))
        .append('g')
        .attr('transform', d => {
        const y = labelHeight * d.index * 1.8;
        return `translate(0,${y})`;
    })
        .attr('width', labelHeight)
        .attr('height', labelHeight)
        .attr('fill', theme.icon)
        .html(d => d.icon);
    panel
        .selectAll(null)
        .data(statsData)
        .enter()
        .append('text')
        .text(d => {
        return `${d.name}`;
    })
        .attr('x', labelHeight * 1.5)
        .attr('y', d => labelHeight * d.index * 1.8 + labelHeight)
        .attr('class', 'gpsc-item')
        .style('--gpsc-i', d => String(d.index))
        .style('fill', theme.text)
        .style('font-size', `${labelHeight}px`);
    panel
        .selectAll(null)
        .data(statsData)
        .enter()
        .append('text')
        .text(d => {
        return `${d.value}`;
    })
        .attr('x', 130)
        .attr('y', d => labelHeight * d.index * 1.8 + labelHeight)
        .attr('class', 'gpsc-item')
        .style('--gpsc-i', d => String(d.index))
        .style('fill', theme.text)
        .style('font-size', `${labelHeight}px`);
    if (!hideLogo) {
        const panelForGitHubLogo = svg.append('g').attr('transform', `translate(220,20)`);
        panelForGitHubLogo.append('g').attr('transform', `scale(6)`).style('fill', theme.icon).html(icon_1.Icon.GITHUB);
    }
    return card.toString();
}
