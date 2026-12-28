"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Card = exports.TITLE_LINE_HEIGHT = void 0;
const d3 = require("d3");
const jsdom_1 = require("jsdom");
exports.TITLE_LINE_HEIGHT = 24;
class Card {
    title;
    width;
    height;
    xPadding;
    yPadding;
    body;
    svg;
    constructor(title = 'Title', width = 1280, height = 1024, theme, xPadding = 30, yPadding = 40) {
        this.title = title;
        this.width = width;
        this.height = height;
        this.xPadding = xPadding;
        this.yPadding = yPadding;
        const fakeDom = new jsdom_1.JSDOM('<!DOCTYPE html><html><body></body></html>');
        this.body = d3.select(fakeDom.window.document).select('body');
        const svgRoot = this.body
            .append('div')
            .attr('class', 'container')
            .append('svg')
            .attr('xmlns', 'http://www.w3.org/2000/svg')
            .attr('width', width)
            .attr('height', height)
            .attr('viewBox', `0 0 ${this.width} ${this.height}`);
        svgRoot.append('style').html(`* {
          font-family: 'Segoe UI', Ubuntu, "Helvetica Neue", Sans-Serif
        }`);
        const root = svgRoot.append('g').attr('class', 'gpsc-root');
        const strokeWidth = 1;
        root.append('rect')
            .attr('x', 1)
            .attr('y', 1)
            .attr('rx', 5)
            .attr('ry', 5)
            .attr('height', `${((height - 2 * strokeWidth) / height) * 100}%`)
            .attr('width', `${((width - 2 * strokeWidth) / width) * 100}%`)
            .attr('stroke', `${theme.stroke}`)
            .attr('stroke-width', strokeWidth)
            .attr('fill', `${theme.background}`)
            .attr('stroke-opacity', `${theme.strokeOpacity}`);
        const titleLines = this.title === '' ? [] : this.title.split('\n');
        titleLines.forEach((line, i) => {
            root.append('text')
                .attr('x', this.xPadding)
                .attr('y', this.yPadding + i * exports.TITLE_LINE_HEIGHT)
                .attr('class', 'gpsc-item')
                .style('--gpsc-i', String(i))
                .style('font-size', `22px`)
                .style('fill', `${theme.title}`)
                .text(line);
        });
        const bodyOffset = titleLines.length <= 1 ? 40 : 40 + (titleLines.length - 1) * exports.TITLE_LINE_HEIGHT;
        this.svg = root.append('g').attr('transform', `translate(0,${bodyOffset})`);
    }
    getSVG() {
        return this.svg;
    }
    toString() {
        return this.body.select('.container').html();
    }
}
exports.Card = Card;
