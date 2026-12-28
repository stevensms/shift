// 24-Hour Radial Shift Chart — Chrome Extension Version
// 24小时圆形排班图 — Chrome 插件适配版
// Radial shift chart, 400×400 SVG

const SVG_NS = 'http://www.w3.org/2000/svg';
const CENTER_X = 200;
const CENTER_Y = 200;
const OUTER_RADIUS = 145;
const INNER_RADIUS = 58;
const RING_GAP = 2;

// 获取中国时间 / Get China time
function getChinaTime() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Shanghai' }));
}

// ---- SVG 绘图函数 / SVG drawing functions ---- //

function drawOuterDecoration(svg) {
  const outerRing = document.createElementNS(SVG_NS, 'circle');
  outerRing.setAttribute('cx', CENTER_X);
  outerRing.setAttribute('cy', CENTER_Y);
  outerRing.setAttribute('r', OUTER_RADIUS + 35);
  outerRing.setAttribute('fill', 'none');
  outerRing.setAttribute('stroke', 'rgba(0, 212, 255, 0.15)');
  outerRing.setAttribute('stroke-width', '1');
  svg.appendChild(outerRing);

  const numberRing = document.createElementNS(SVG_NS, 'circle');
  numberRing.setAttribute('cx', CENTER_X);
  numberRing.setAttribute('cy', CENTER_Y);
  numberRing.setAttribute('r', OUTER_RADIUS + 22);
  numberRing.setAttribute('fill', 'none');
  numberRing.setAttribute('stroke', 'rgba(255, 255, 255, 0.05)');
  numberRing.setAttribute('stroke-width', '20');
  svg.appendChild(numberRing);
}

function drawBackgroundCircle(svg) {
  const circle = document.createElementNS(SVG_NS, 'circle');
  circle.setAttribute('cx', CENTER_X);
  circle.setAttribute('cy', CENTER_Y);
  circle.setAttribute('r', OUTER_RADIUS + 2);
  circle.setAttribute('fill', 'url(#outerRingGradient)');
  circle.setAttribute('stroke', 'rgba(0, 212, 255, 0.4)');
  circle.setAttribute('stroke-width', '1.5');
  svg.appendChild(circle);
}

function drawInnerDecoration(svg) {
  const innerCircle = document.createElementNS(SVG_NS, 'circle');
  innerCircle.setAttribute('cx', CENTER_X);
  innerCircle.setAttribute('cy', CENTER_Y);
  innerCircle.setAttribute('r', INNER_RADIUS);
  innerCircle.setAttribute('fill', 'url(#innerCircleGradient)');
  innerCircle.setAttribute('stroke', 'rgba(0, 212, 255, 0.5)');
  innerCircle.setAttribute('stroke-width', '1.5');
  svg.appendChild(innerCircle);

  const innerRing = document.createElementNS(SVG_NS, 'circle');
  innerRing.setAttribute('cx', CENTER_X);
  innerRing.setAttribute('cy', CENTER_Y);
  innerRing.setAttribute('r', INNER_RADIUS - 8);
  innerRing.setAttribute('fill', 'none');
  innerRing.setAttribute('stroke', 'rgba(124, 58, 237, 0.4)');
  innerRing.setAttribute('stroke-width', '1');
  svg.appendChild(innerRing);

  const centerText = document.createElementNS(SVG_NS, 'text');
  centerText.setAttribute('x', CENTER_X);
  centerText.setAttribute('y', CENTER_Y);
  centerText.setAttribute('text-anchor', 'middle');
  centerText.setAttribute('dominant-baseline', 'middle');
  centerText.setAttribute('fill', 'rgba(0, 212, 255, 0.6)');
  centerText.setAttribute('font-size', '14');
  centerText.setAttribute('font-weight', 'bold');
  centerText.setAttribute('font-family', "'Courier New', monospace");
  centerText.textContent = '24H';
  svg.appendChild(centerText);
}

function drawHourMarkers(svg) {
  for (let hour = 0; hour < 24; hour++) {
    const angle = (hour / 24) * 360 - 90;
    const radians = angle * Math.PI / 180;

    const tickInner = OUTER_RADIUS + 3;
    const tickOuter = hour % 3 === 0 ? OUTER_RADIUS + 12 : OUTER_RADIUS + 8;

    const x1 = CENTER_X + tickInner * Math.cos(radians);
    const y1 = CENTER_Y + tickInner * Math.sin(radians);
    const x2 = CENTER_X + tickOuter * Math.cos(radians);
    const y2 = CENTER_Y + tickOuter * Math.sin(radians);

    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y2);

    if (hour % 6 === 0) {
      line.setAttribute('stroke', '#00d4ff');
      line.setAttribute('stroke-width', '2.5');
    } else if (hour % 3 === 0) {
      line.setAttribute('stroke', 'rgba(0, 212, 255, 0.7)');
      line.setAttribute('stroke-width', '1.5');
    } else {
      line.setAttribute('stroke', 'rgba(255, 255, 255, 0.35)');
      line.setAttribute('stroke-width', '1');
    }
    line.setAttribute('stroke-linecap', 'round');
    svg.appendChild(line);

    // 每3小时标签 / Label every 3 hours
    if (hour % 3 === 0) {
      const labelRadius = OUTER_RADIUS + 24;
      const labelX = CENTER_X + labelRadius * Math.cos(radians);
      const labelY = CENTER_Y + labelRadius * Math.sin(radians);

      const text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', labelX);
      text.setAttribute('y', labelY);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'middle');

      if (hour % 6 === 0) {
        text.setAttribute('fill', '#00d4ff');
        text.setAttribute('font-size', '13');
        text.setAttribute('font-weight', 'bold');
      } else {
        text.setAttribute('fill', 'rgba(255, 255, 255, 0.85)');
        text.setAttribute('font-size', '11');
      }
      text.setAttribute('font-family', "'Segoe UI', Arial, sans-serif");
      text.textContent = hour.toString().padStart(2, '0');
      svg.appendChild(text);
    }
  }
}

function drawShiftArc(svg, shift, innerRadius, outerRadius) {
  const [startH, startM, endH, endM] = shift.time;
  let startAngle = ((startH + startM / 60) / 24) * 360 - 90;
  let endAngle = ((endH + endM / 60) / 24) * 360 - 90;

  if (endH === 24) endAngle = 270;

  if (endAngle <= startAngle && endH !== 24) {
    drawArcSegment(svg, shift, innerRadius, outerRadius, startAngle, 270);
    drawArcSegment(svg, shift, innerRadius, outerRadius, -90, endAngle);
  } else {
    drawArcSegment(svg, shift, innerRadius, outerRadius, startAngle, endAngle);
  }
}

function drawArcSegment(svg, shift, innerRadius, outerRadius, startAngle, endAngle) {
  const startRad = startAngle * Math.PI / 180;
  const endRad = endAngle * Math.PI / 180;

  const x1O = CENTER_X + outerRadius * Math.cos(startRad);
  const y1O = CENTER_Y + outerRadius * Math.sin(startRad);
  const x2O = CENTER_X + outerRadius * Math.cos(endRad);
  const y2O = CENTER_Y + outerRadius * Math.sin(endRad);
  const x1I = CENTER_X + innerRadius * Math.cos(startRad);
  const y1I = CENTER_Y + innerRadius * Math.sin(startRad);
  const x2I = CENTER_X + innerRadius * Math.cos(endRad);
  const y2I = CENTER_Y + innerRadius * Math.sin(endRad);

  const largeArc = (endAngle - startAngle > 180) ? 1 : 0;

  const d = `M ${x1O} ${y1O} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2O} ${y2O} L ${x2I} ${y2I} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x1I} ${y1I} Z`;

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', d);
  path.setAttribute('fill', shift.color);
  path.setAttribute('class', 'shift-arc');
  path.setAttribute('data-shift-id', shift.id);
  path.setAttribute('opacity', '0.9');
  path.setAttribute('stroke', 'rgba(255,255,255,0.25)');
  path.setAttribute('stroke-width', '0.8');
  svg.appendChild(path);
}

function drawCurrentTimeHand(svg, now) {
  const hour = now.getHours();
  const minute = now.getMinutes();
  const angle = ((hour + minute / 60) / 24) * 360 - 90;
  const radians = angle * Math.PI / 180;

  // 阴影 / Shadow
  const shadowX = CENTER_X + (OUTER_RADIUS + 4) * Math.cos(radians);
  const shadowY = CENTER_Y + (OUTER_RADIUS + 4) * Math.sin(radians);
  const shadow = document.createElementNS(SVG_NS, 'line');
  shadow.setAttribute('x1', CENTER_X + 1.5);
  shadow.setAttribute('y1', CENTER_Y + 1.5);
  shadow.setAttribute('x2', shadowX + 1.5);
  shadow.setAttribute('y2', shadowY + 1.5);
  shadow.setAttribute('stroke', 'rgba(0,0,0,0.3)');
  shadow.setAttribute('stroke-width', '4');
  shadow.setAttribute('stroke-linecap', 'round');
  svg.appendChild(shadow);

  // 指针 / Hand
  const x = CENTER_X + (OUTER_RADIUS + 4) * Math.cos(radians);
  const y = CENTER_Y + (OUTER_RADIUS + 4) * Math.sin(radians);
  const line = document.createElementNS(SVG_NS, 'line');
  line.setAttribute('x1', CENTER_X);
  line.setAttribute('y1', CENTER_Y);
  line.setAttribute('x2', x);
  line.setAttribute('y2', y);
  line.setAttribute('stroke', '#ff4757');
  line.setAttribute('stroke-width', '2.5');
  line.setAttribute('stroke-linecap', 'round');
  line.setAttribute('filter', 'url(#glow)');
  svg.appendChild(line);

  // 箭头 / Arrow tip
  const tipRadius = OUTER_RADIUS + 14;
  const tipX = CENTER_X + tipRadius * Math.cos(radians);
  const tipY = CENTER_Y + tipRadius * Math.sin(radians);
  const perpAngle = radians + Math.PI / 2;
  const triSize = 5;
  const baseX1 = CENTER_X + (OUTER_RADIUS + 4) * Math.cos(radians) + triSize * Math.cos(perpAngle);
  const baseY1 = CENTER_Y + (OUTER_RADIUS + 4) * Math.sin(radians) + triSize * Math.sin(perpAngle);
  const baseX2 = CENTER_X + (OUTER_RADIUS + 4) * Math.cos(radians) - triSize * Math.cos(perpAngle);
  const baseY2 = CENTER_Y + (OUTER_RADIUS + 4) * Math.sin(radians) - triSize * Math.sin(perpAngle);
  const triangle = document.createElementNS(SVG_NS, 'polygon');
  triangle.setAttribute('points', `${tipX},${tipY} ${baseX1},${baseY1} ${baseX2},${baseY2}`);
  triangle.setAttribute('fill', '#ff4757');
  triangle.setAttribute('filter', 'url(#glow)');
  svg.appendChild(triangle);

  // 中心圆 / Center dot
  const centerOuter = document.createElementNS(SVG_NS, 'circle');
  centerOuter.setAttribute('cx', CENTER_X);
  centerOuter.setAttribute('cy', CENTER_Y);
  centerOuter.setAttribute('r', 10);
  centerOuter.setAttribute('fill', '#1a1a2e');
  centerOuter.setAttribute('stroke', '#ff4757');
  centerOuter.setAttribute('stroke-width', '2.5');
  svg.appendChild(centerOuter);

  const centerDot = document.createElementNS(SVG_NS, 'circle');
  centerDot.setAttribute('cx', CENTER_X);
  centerDot.setAttribute('cy', CENTER_Y);
  centerDot.setAttribute('r', 4);
  centerDot.setAttribute('fill', '#ff4757');
  centerDot.setAttribute('filter', 'url(#glow)');
  svg.appendChild(centerDot);
}

// 选择时间指针（虚线） / Selected time indicator (dashed)
function drawSelectedTimeHand(svg, hour, minute) {
  const angle = ((hour + minute / 60) / 24) * 360 - 90;
  const radians = angle * Math.PI / 180;
  const x = CENTER_X + (OUTER_RADIUS + 4) * Math.cos(radians);
  const y = CENTER_Y + (OUTER_RADIUS + 4) * Math.sin(radians);

  const line = document.createElementNS(SVG_NS, 'line');
  line.setAttribute('x1', CENTER_X);
  line.setAttribute('y1', CENTER_Y);
  line.setAttribute('x2', x);
  line.setAttribute('y2', y);
  line.setAttribute('stroke', 'rgba(0,212,255,0.5)');
  line.setAttribute('stroke-width', '1.5');
  line.setAttribute('stroke-dasharray', '6 4');
  line.setAttribute('stroke-linecap', 'round');
  svg.appendChild(line);
}

// 主渲染函数 / Main render function
function renderChart(selectedDay, overrides, selectedHour, selectedMinute) {
  const svg = document.getElementById('clockChart');
  if (!svg) return;
  svg.innerHTML = '';

  // SVG defs (渐变和滤镜)
  const defs = document.createElementNS(SVG_NS, 'defs');
  defs.innerHTML = `
    <radialGradient id="outerRingGradient">
      <stop offset="0%" stop-color="rgba(255,255,255,0.08)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0.02)"/>
    </radialGradient>
    <radialGradient id="innerCircleGradient">
      <stop offset="0%" stop-color="#2a2a4a"/>
      <stop offset="100%" stop-color="#1a1a2e"/>
    </radialGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
      <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>`;
  svg.appendChild(defs);

  const now = getChinaTime();
  const currentDay = now.getDay();
  const diff = selectedDay - currentDay;
  const selectedDate = new Date(now);
  selectedDate.setDate(selectedDate.getDate() + diff);

  const dayType = ShiftSchedule.getDayType(selectedDate, overrides);
  const shifts = ShiftSchedule.getShiftsForDayType(dayType);

  let numRings = shifts.length || 1;
  const availableRadius = OUTER_RADIUS - INNER_RADIUS;
  const ringWidth = (availableRadius - (numRings - 1) * RING_GAP) / numRings;

  drawOuterDecoration(svg);
  drawBackgroundCircle(svg);

  shifts.forEach((shift, index) => {
    const outerR = OUTER_RADIUS - index * (ringWidth + RING_GAP);
    const innerR = outerR - ringWidth;
    drawShiftArc(svg, shift, innerR, outerR);
  });

  drawHourMarkers(svg);
  drawInnerDecoration(svg);

  // 选择时间指针 / Selected time indicator
  if (selectedHour !== null && selectedMinute !== null) {
    drawSelectedTimeHand(svg, selectedHour, selectedMinute);
  }

  // 当天显示当前时间指针 / Show current time hand for today
  if (selectedDay === now.getDay()) {
    drawCurrentTimeHand(svg, now);
  }

  return { shifts, dayType, selectedDate };
}

// 更新图例 / Update legend
function updateLegend(shifts) {
  const container = document.getElementById('legend');
  if (!container) return;
  container.innerHTML = shifts.map(s =>
    `<div class="legend-item"><span class="legend-dot" style="background:${s.color}"></span>${s.nameCN}</div>`
  ).join('');
}

// 导出 / Export
window.ShiftChart = {
  getChinaTime,
  renderChart,
  updateLegend
};
