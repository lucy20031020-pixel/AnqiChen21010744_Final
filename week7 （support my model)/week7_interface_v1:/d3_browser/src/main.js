/**
 * D3 bar chart: evidence scores by group.
 * Dataset: evidence_sample.csv (served from /public).
 * Interaction: threshold slider filters rows by score, then aggregates by group.
 */

import * as d3 from 'd3';

const WIDTH = 600;
const HEIGHT = 300;
const MARGIN = { top: 20, right: 20, bottom: 40, left: 50 };

let rawData = [];
let threshold = 0;

const DATA_URL = '/evidence_sample.csv';

const ID_ACCESSOR = (d) => d.id;
const GROUP_ACCESSOR = (d) => d.pred_label;
const SCORE_ACCESSOR = (d) => d.pred_score;

function loadData() {
  return d3.csv(DATA_URL, (row) => {
    const pred_label = (row.pred_label ?? '').trim();
    const pred_score = Number(row.pred_score);

    const id =
      row.id ??
      `${row.source ?? ''}-${row.url ?? ''}-${row.text ?? ''}-${pred_label}-${row.pred_score ?? ''}`;

    return {
      id,
      pred_label,
      pred_score,
    };
  });
}

function filteredRows() {
  return rawData.filter((d) => Number.isFinite(SCORE_ACCESSOR(d)) && SCORE_ACCESSOR(d) >= threshold);
}

function aggregateByGroup(rows) {
  return d3
    .rollups(
      rows,
      (v) => d3.mean(v, SCORE_ACCESSOR),
      GROUP_ACCESSOR
    )
    .map(([pred_label, pred_score]) => ({
      id: pred_label,
      pred_label,
      pred_score: pred_score ?? 0,
    }));
}

function drawChart(aggData) {
  const svg = d3.select('#chart').selectAll('svg').data([null]);
  svg.exit().remove();

  const svgEnter = svg.enter().append('svg').attr('width', WIDTH).attr('height', HEIGHT);
  const g = svgEnter.append('g').merge(svg.select('g'));

  const innerWidth = WIDTH - MARGIN.left - MARGIN.right;
  const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom;

  const groups = aggData.map(GROUP_ACCESSOR);

  const xScale = d3.scaleBand().domain(groups).range([0, innerWidth]).padding(0.2);

  const maxScore = d3.max(rawData, SCORE_ACCESSOR);
  const yMax = Number.isFinite(maxScore) ? maxScore : 1;

  const yScale = d3.scaleLinear().domain([0, yMax]).range([innerHeight, 0]);

  const xAxis = d3.axisBottom(xScale);
  const yAxis = d3.axisLeft(yScale).ticks(5);

  g.attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

  const xAxisG = g.selectAll('.x-axis').data([null]);
  xAxisG
    .enter()
    .append('g')
    .attr('class', 'x-axis')
    .merge(xAxisG)
    .attr('transform', `translate(0,${innerHeight})`)
    .call(xAxis);

  const yAxisG = g.selectAll('.y-axis').data([null]);
  yAxisG.enter().append('g').attr('class', 'y-axis').merge(yAxisG).call(yAxis);

  const bars = g.selectAll('.bar').data(aggData, ID_ACCESSOR);

  bars.exit().remove();

  bars
    .enter()
    .append('rect')
    .attr('class', 'bar')
    .merge(bars)
    .attr('x', (d) => xScale(GROUP_ACCESSOR(d)) ?? 0)
    .attr('y', (d) => yScale(SCORE_ACCESSOR(d)))
    .attr('width', xScale.bandwidth())
    .attr('height', (d) => innerHeight - yScale(SCORE_ACCESSOR(d)))
    .attr('fill', '#2563eb')
    .attr('opacity', 0.85);

  g.selectAll('.bar').raise();
}

function init() {
  loadData()
    .then((data) => {
      rawData = data;

      const agg0 = aggregateByGroup(filteredRows());
      drawChart(agg0);

      d3.select('#threshold').on('input', function () {
        threshold = Number(this.value);
        d3.select('#threshold-value').text(threshold);

        const agg = aggregateByGroup(filteredRows());
        drawChart(agg);
      });
    })
    .catch((err) => {
      console.error('CSV load failed:', err);
      document.getElementById('chart').innerHTML =
        '<p>Could not load data. Check file path and CSV headers.</p >';
    });
}

init();