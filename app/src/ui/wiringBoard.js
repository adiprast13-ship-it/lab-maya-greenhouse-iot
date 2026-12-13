import { TERMINAL_MAP, WIRING_TERMINALS } from '../core/hardware/wiringGraph.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, text = null) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  if (text !== null) el.textContent = text;
  return el;
}

const BOARD_BOXES = [
  { id: 'sensor', title: 'SENSOR KAPASITIF', sub: '3.3V Analog', x: 18, y: 34, w: 130, h: 138, fill: '#142621', stroke: '#22c55e' },
  { id: 'psu', title: 'POWER SUPPLY', sub: '12V / 5V Dual Rail', x: 18, y: 204, w: 130, h: 136, fill: '#1f232c', stroke: '#f59e0b' },
  { id: 'esp32', title: 'ESP32 DEVKIT', sub: 'ADC GPIO34 • OUT GPIO26', x: 248, y: 46, w: 134, h: 182, fill: '#111827', stroke: '#38bdf8' },
  { id: 'mosfet', title: 'DRIVER MOSFET', sub: 'Proteksi Flyback 12V', x: 468, y: 46, w: 124, h: 140, fill: '#172554', stroke: '#60a5fa' },
  { id: 'pump', title: 'POMPA AIR DC', sub: 'Aktuator 12V Bed A', x: 468, y: 220, w: 124, h: 112, fill: '#1e293b', stroke: '#ef4444' },
];

const KIND_COLORS = {
  power12v: '#ef4444',
  power5v: '#f97316',
  power3v3: '#fb923c',
  gnd: '#94a3b8',
  adc: '#facc15',
  gpioOut: '#22d3ee',
  gpioAlt: '#818cf8',
  motorPos: '#f87171',
  motorNeg: '#60a5fa',
};

/**
 * Renders an accessible, safe-DOM-only interactive SVG wiring station (UI-005).
 * Students can connect any two terminals by clicking/activating terminal A then terminal B,
 * and remove any wire by clicking the wire or its chip in the wire list.
 */
export function renderWiringBoardSvg(container, { wires = [], selectedTerminal = null, diag = null, onSelectTerminal, onRemoveWire }) {
  container.replaceChildren();

  const svg = svgEl('svg', {
    viewBox: '0 0 620 356',
    class: 'wiring-svg',
    role: 'group',
    'aria-label': 'Papan Wiring Virtual ESP32, Sensor, Driver MOSFET, PSU, dan Pompa',
  });

  // Subtle schematic grid backdrop
  svg.appendChild(svgEl('rect', { x: 0, y: 0, width: 620, height: 356, rx: 14, fill: '#0b1614', stroke: '#23443c', 'stroke-width': 1.5 }));

  // Component boards (decorative backdrop; pointer-events disabled so pins & wires always receive clicks cleanly)
  for (const b of BOARD_BOXES) {
    const g = svgEl('g', { class: `wb-board wb-${b.id}`, 'pointer-events': 'none' });
    g.appendChild(
      svgEl('rect', {
        x: b.x,
        y: b.y,
        width: b.w,
        height: b.h,
        rx: 10,
        fill: b.fill,
        stroke: b.stroke,
        'stroke-width': 1.8,
      })
    );
    g.appendChild(
      svgEl(
        'text',
        { x: b.x + b.w / 2, y: b.y + 18, 'text-anchor': 'middle', fill: '#f8fafc', 'font-size': 9.5, 'font-weight': 700 },
        b.title
      )
    );
    g.appendChild(
      svgEl(
        'text',
        { x: b.x + b.w / 2, y: b.y + 30, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 7.5 },
        b.sub
      )
    );
    svg.appendChild(g);
  }

  // Wires layer (smooth quadratic/cubic Bezier curves so routing is crystal clear!)
  const wiresGroup = svgEl('g', { class: 'wb-wires' });
  for (const w of wires) {
    const a = TERMINAL_MAP[w.from];
    const b = TERMINAL_MAP[w.to];
    if (!a || !b) continue;
    const midX = (a.x + b.x) / 2;
    const bendY = Math.abs(a.x - b.x) < 35 ? (a.y + b.y) / 2 : Math.min(a.y, b.y) - 22;
    const d = `M ${a.x} ${a.y} Q ${midX} ${bendY} ${b.x} ${b.y}`;
    const isFaultWire =
      Boolean(diag?.directGpioPumpFault && (w.from.startsWith('pump:') || w.to.startsWith('pump:')) && (w.from.includes('GPIO') || w.to.includes('GPIO'))) ||
      Boolean(diag?.powerShortFault || diag?.overvoltageEsp32Fault || diag?.railConflict5v3v3) ||
      Boolean(diag?.crossNetConflicts?.includes(`${w.from} ↔ ${w.to}`));

    const isEnergizedValid = Boolean(diag?.wiringValid && !isFaultWire);
    const path = svgEl('path', {
      d,
      fill: 'none',
      stroke: isFaultWire ? '#ff2d55' : w.color || '#38bdf8',
      'stroke-width': isFaultWire ? 4 : 3.2,
      'stroke-linecap': 'round',
      'stroke-dasharray': isFaultWire ? '6 4' : isEnergizedValid ? '9 5' : 'none',
      class: `wb-wire-path${isEnergizedValid ? ' is-energized' : ''}${isFaultWire ? ' is-fault' : ''}`,
      tabindex: '0',
      role: 'button',
      'aria-label': `Lepas kabel ${w.from} ke ${w.to}`,
    });
    path.addEventListener('click', () => onRemoveWire?.(w.id));
    path.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        onRemoveWire?.(w.id);
      }
    });
    wiresGroup.appendChild(path);
  }
  svg.appendChild(wiresGroup);

  // Non-interactive terminal pin labels layer (kept separate so each .wb-pin hit box centers exactly on the terminal circle!)
  const labelsGroup = svgEl('g', { class: 'wb-labels', 'pointer-events': 'none' });
  // Interactive Terminals layer (clickable & keyboard focusable!)
  const termGroup = svgEl('g', { class: 'wb-terminals' });
  for (const t of WIRING_TERMINALS) {
    const isSelected = selectedTerminal === t.id;
    const isLeftSide = t.component === 'sensor' || t.component === 'psu' || t.id === 'esp32:GPIO26' || t.id === 'esp32:GPIO25' || t.id === 'mosfet:OUT+' || t.id === 'mosfet:OUT-' || t.component === 'pump';
    const textX = isLeftSide ? t.x - 13 : t.x + 13;
    const anchor = isLeftSide ? 'end' : 'start';

    labelsGroup.appendChild(
      svgEl(
        'text',
        {
          x: textX,
          y: t.y + 3,
          'text-anchor': anchor,
          fill: isSelected ? '#ffffff' : '#e2e8f0',
          'font-size': 8.5,
          'font-weight': isSelected ? 700 : 500,
        },
        t.pin
      )
    );

    const g = svgEl('g', {
      class: `wb-pin${isSelected ? ' is-selected' : ''}`,
      'data-terminal': t.id,
      tabindex: '0',
      role: 'button',
      'aria-pressed': String(isSelected),
      'aria-label': `Terminal ${t.id} (${t.label})`,
    });

    // Generous hit target centered exactly on (t.x, t.y)
    g.appendChild(svgEl('circle', { cx: t.x, cy: t.y, r: 12, fill: 'transparent', 'pointer-events': 'all' }));
    g.appendChild(
      svgEl('circle', {
        cx: t.x,
        cy: t.y,
        r: isSelected ? 7.5 : 6,
        fill: KIND_COLORS[t.kind] || '#38bdf8',
        stroke: isSelected ? '#ffffff' : '#0f172a',
        'stroke-width': isSelected ? 2.5 : 1.5,
      })
    );

    const activate = () => onSelectTerminal?.(t.id);
    g.addEventListener('click', activate);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
    termGroup.appendChild(g);
  }
  svg.appendChild(labelsGroup);
  svg.appendChild(termGroup);

  container.appendChild(svg);
}
