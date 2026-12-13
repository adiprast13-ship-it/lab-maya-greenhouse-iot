/**
 * CP05-R1 Recognizable Hardware Component SVG Icons (GHS-SUP-005 §11).
 * Pure safe-DOM SVG creation via createElementNS (zero markup injection).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  return node;
}

export function createHardwareIconSvg(compId) {
  const svg = el('svg', {
    viewBox: '0 0 32 32',
    width: 28,
    height: 28,
    class: 'hw-comp-icon',
    'aria-hidden': 'true',
    focusable: 'false',
  });

  // Base dark tile backdrop
  svg.appendChild(el('rect', { x: 1, y: 1, width: 30, height: 30, rx: 7, fill: '#0b1714', stroke: '#3b6359', 'stroke-width': 1.2 }));

  switch (compId) {
    case 'sensor':
      // Capacitive soil probe PCB
      svg.appendChild(el('rect', { x: 11, y: 4, width: 10, height: 8, rx: 2, fill: '#1e3a5f', stroke: '#38bdf8', 'stroke-width': 1.2 }));
      svg.appendChild(el('rect', { x: 12.5, y: 12, width: 3, height: 15, rx: 1.5, fill: '#d97706' }));
      svg.appendChild(el('rect', { x: 16.5, y: 12, width: 3, height: 15, rx: 1.5, fill: '#d97706' }));
      svg.appendChild(el('circle', { cx: 16, cy: 8, r: 1.5, fill: '#7dd3fc' }));
      break;
    case 'esp32':
      // ESP32 board with RF shield & Wi-Fi trace + pins
      svg.appendChild(el('rect', { x: 8, y: 5, width: 16, height: 22, rx: 2, fill: '#172554', stroke: '#60a5fa', 'stroke-width': 1.3 }));
      svg.appendChild(el('rect', { x: 11, y: 10, width: 10, height: 9, rx: 1, fill: '#cbd5e1' }));
      svg.appendChild(el('path', { d: 'M12 8 L14 6.5 L16 8 L18 6.5 L20 8', fill: 'none', stroke: '#fbbf24', 'stroke-width': 1.2 }));
      svg.appendChild(el('rect', { x: 13, y: 23, width: 6, height: 3, rx: 0.6, fill: '#94a3b8' }));
      for (let py = 8; py <= 22; py += 4) {
        svg.appendChild(el('circle', { cx: 6.2, cy: py, r: 1, fill: '#fbbf24' }));
        svg.appendChild(el('circle', { cx: 25.8, cy: py, r: 1, fill: '#fbbf24' }));
      }
      break;
    case 'mosfet':
      // MOSFET module with heatsink + flyback diode
      svg.appendChild(el('rect', { x: 6, y: 7, width: 20, height: 18, rx: 2, fill: '#14532d', stroke: '#4ade80', 'stroke-width': 1.2 }));
      svg.appendChild(el('rect', { x: 11, y: 9, width: 10, height: 8, rx: 1, fill: '#334155', stroke: '#cbd5e1', 'stroke-width': 1 }));
      svg.appendChild(el('circle', { cx: 16, cy: 11.5, r: 1.2, fill: '#0f172a' }));
      svg.appendChild(el('line', { x1: 12, y1: 17, x2: 12, y2: 22, stroke: '#fbbf24', 'stroke-width': 1.4 }));
      svg.appendChild(el('line', { x1: 16, y1: 17, x2: 16, y2: 22, stroke: '#fbbf24', 'stroke-width': 1.4 }));
      svg.appendChild(el('line', { x1: 20, y1: 17, x2: 20, y2: 22, stroke: '#fbbf24', 'stroke-width': 1.4 }));
      break;
    case 'psu':
      // Dual-rail 12V/5V Power Supply
      svg.appendChild(el('rect', { x: 6, y: 7, width: 20, height: 18, rx: 3, fill: '#1e293b', stroke: '#94a3b8', 'stroke-width': 1.3 }));
      svg.appendChild(el('polygon', { points: '17,9 12,17 16,17 15,23 20,15 16,15', fill: '#fbbf24' }));
      break;
    case 'pump':
      // DC Water Pump housing + inlet/outlet
      svg.appendChild(el('circle', { cx: 15, cy: 17, r: 8, fill: '#0f4c5c', stroke: '#38bdf8', 'stroke-width': 1.4 }));
      svg.appendChild(el('circle', { cx: 15, cy: 17, r: 3, fill: '#7dd3fc' }));
      svg.appendChild(el('rect', { x: 18, y: 7, width: 7, height: 4, rx: 1, fill: '#38bdf8' }));
      svg.appendChild(el('rect', { x: 5, y: 15, width: 5, height: 4, rx: 1, fill: '#0284c7' }));
      break;
    case 'hose':
      // Blue drip irrigation hose + drops
      svg.appendChild(el('path', { d: 'M6 12 Q16 7 26 12', fill: 'none', stroke: '#38bdf8', 'stroke-width': 3, 'stroke-linecap': 'round' }));
      svg.appendChild(el('path', { d: 'M11 16 Q11 21 11 21', stroke: '#7dd3fc', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
      svg.appendChild(el('circle', { cx: 11, cy: 22, r: 2, fill: '#38bdf8' }));
      svg.appendChild(el('circle', { cx: 16, cy: 20, r: 2, fill: '#7dd3fc' }));
      svg.appendChild(el('circle', { cx: 21, cy: 22, r: 2, fill: '#38bdf8' }));
      break;
    case 'rgb-lamp':
      // RGB LED bulb (neutral lighting icon)
      svg.appendChild(el('circle', { cx: 16, cy: 13, r: 7, fill: '#312e81', stroke: '#c084fc', 'stroke-width': 1.3 }));
      svg.appendChild(el('circle', { cx: 13.5, cy: 12, r: 2, fill: '#f87171' }));
      svg.appendChild(el('circle', { cx: 18.5, cy: 12, r: 2, fill: '#4ade80' }));
      svg.appendChild(el('circle', { cx: 16, cy: 15.5, r: 2, fill: '#60a5fa' }));
      svg.appendChild(el('rect', { x: 13, y: 20, width: 6, height: 5, rx: 1.2, fill: '#94a3b8' }));
      break;
    case 'decor-buzzer':
      // Piezo audio buzzer with sound arcs
      svg.appendChild(el('circle', { cx: 13, cy: 16, r: 6.5, fill: '#1f2937', stroke: '#e2e8f0', 'stroke-width': 1.3 }));
      svg.appendChild(el('circle', { cx: 13, cy: 16, r: 2, fill: '#0b1714', stroke: '#94a3b8', 'stroke-width': 1 }));
      svg.appendChild(el('path', { d: 'M21.5 12 Q24.5 16 21.5 20', fill: 'none', stroke: '#fde68a', 'stroke-width': 1.5, 'stroke-linecap': 'round' }));
      svg.appendChild(el('path', { d: 'M24 9.5 Q28 16 24 22.5', fill: 'none', stroke: '#fbbf24', 'stroke-width': 1.4, 'stroke-linecap': 'round' }));
      break;
    default:
      svg.appendChild(el('rect', { x: 9, y: 9, width: 14, height: 14, rx: 3, fill: '#334155', stroke: '#94a3b8', 'stroke-width': 1.3 }));
      break;
  }

  return svg;
}
