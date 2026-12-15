/**
 * CP09 Final Asset Production Renderer (100% Local Rp0 — Master Visual Opsi D Cohesive).
 *
 * Generates and optimizes:
 *  - Paket A: 4 consistent Indonesian Greenhouse Supervisor portraits (CHR-001 / CHR-002)
 *    - app/public/assets/characters/chr_supervisor_{neutral,explaining,concerned,approving}.webp (512x512)
 *  - Paket C: 4 architectural station backdrops matching Option D glasshouse school palette (BG-008..BG-011)
 *    - app/public/assets/backdrops/bg_{workshop_station,control_box_wiring,control_room,testing_station}_v001.webp (1280x720)
 *  - Visual Proof Sheet:
 *    - docs/production/assets_cp09_v1/CP09_ASSETS_PROOF_SHEET.png
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { launchPortableChromium } from '../tests/e2e/harness.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(appDir, '..');
const charDir = path.join(appDir, 'public', 'assets', 'characters');
const bgDir = path.join(appDir, 'public', 'assets', 'backdrops');
const proofDir = path.join(repoRoot, 'docs', 'production', 'assets_cp09_v1');
const tmpDir = path.join(proofDir, '_tmp_png');

fs.mkdirSync(charDir, { recursive: true });
fs.mkdirSync(bgDir, { recursive: true });
fs.mkdirSync(tmpDir, { recursive: true });

function buildSupervisorSvg(expression) {
  const presets = {
    neutral: {
      bgTop: '#16352e',
      bgBot: '#0d221d',
      ring: '#34d399',
      halo: 'rgba(52, 211, 153, 0.22)',
      browL: 'M 192 204 Q 214 196 236 202',
      browR: 'M 276 202 Q 298 196 320 204',
      eyeHeight: 10,
      pupilY: 224,
      mouth: 'M 226 286 Q 256 303 286 286',
      mouthFill: 'none',
      badge: '',
      hand: '',
    },
    explaining: {
      bgTop: '#133447',
      bgBot: '#0b1e2b',
      ring: '#38bdf8',
      halo: 'rgba(56, 189, 248, 0.24)',
      browL: 'M 190 198 Q 214 188 238 197',
      browR: 'M 274 197 Q 298 188 322 198',
      eyeHeight: 11,
      pupilY: 223,
      mouth: 'M 230 284 Q 256 309 282 284 Q 256 293 230 284 Z',
      mouthFill: '#9a3b34',
      badge: `
        <g transform="translate(390, 96)">
          <circle cx="0" cy="0" r="34" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="4"/>
          <path d="M 0 -16 C -11 -16 -16 -7 -10 2 C -6 7 -6 10 -6 14 L 6 14 C 6 10 6 7 10 2 C 16 -7 11 -16 0 -16 Z" fill="#fef08a"/>
          <rect x="-5" y="16" width="10" height="4" rx="2" fill="#e2e8f0"/>
        </g>`,
      hand: `
        <g transform="translate(342, 344)">
          <path d="M 0 72 L 16 14 C 20 0 38 4 36 20 L 32 48 L 44 42 C 56 36 66 50 56 62 L 40 86 L 0 88 Z" fill="#c98f66" stroke="#8a5636" stroke-width="3" stroke-linejoin="round"/>
          <path d="M 25 18 L 28 36" stroke="#8a5636" stroke-width="2.5" stroke-linecap="round"/>
        </g>`,
    },
    concerned: {
      bgTop: '#3e2318',
      bgBot: '#21120c',
      ring: '#f59e0b',
      halo: 'rgba(245, 158, 11, 0.24)',
      browL: 'M 190 210 Q 214 202 238 193',
      browR: 'M 274 193 Q 298 202 322 210',
      eyeHeight: 9.5,
      pupilY: 226,
      mouth: 'M 232 296 Q 256 284 280 296',
      mouthFill: 'none',
      badge: `
        <g transform="translate(390, 96)">
          <circle cx="0" cy="0" r="34" fill="#d97706" stroke="#fef3c7" stroke-width="4"/>
          <path d="M 0 -18 L 19 14 L -19 14 Z" fill="#fef3c7" stroke="#92400e" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="-2.5" y="-8" width="5" height="12" rx="2" fill="#92400e"/>
          <circle cx="0" cy="8.5" r="2.8" fill="#92400e"/>
        </g>`,
      hand: '',
    },
    approving: {
      bgTop: '#123d2d',
      bgBot: '#092219',
      ring: '#10b981',
      halo: 'rgba(16, 185, 129, 0.28)',
      browL: 'M 190 198 Q 214 189 238 199',
      browR: 'M 274 199 Q 298 189 322 198',
      eyeHeight: 8.5,
      pupilY: 222,
      mouth: 'M 222 280 Q 256 314 290 280 Q 256 290 222 280 Z',
      mouthFill: '#ffffff',
      badge: `
        <g transform="translate(390, 96)">
          <circle cx="0" cy="0" r="34" fill="#10b981" stroke="#d1fae5" stroke-width="4"/>
          <path d="M -14 1 L -4 11 L 16 -10" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g>`,
      hand: `
        <g transform="translate(346, 356)">
          <path d="M 2 52 L 12 22 L 16 -2 C 18 -14 34 -14 34 0 L 32 22 L 50 22 C 60 22 62 34 54 40 C 60 44 58 54 48 58 C 54 62 50 72 40 72 L 4 72 Z" fill="#c98f66" stroke="#8a5636" stroke-width="3" stroke-linejoin="round"/>
        </g>`,
    },
  };
  const p = presets[expression];

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>
  html, body { margin: 0; padding: 0; width: 512px; height: 512px; overflow: hidden; background: transparent; }
</style></head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="38%" r="65%">
      <stop offset="0%" stop-color="${p.bgTop}"/>
      <stop offset="100%" stop-color="${p.bgBot}"/>
    </radialGradient>
    <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#dfb08a"/>
      <stop offset="58%" stop-color="#c99168"/>
      <stop offset="100%" stop-color="#ae744c"/>
    </linearGradient>
    <linearGradient id="neckGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#9e6742"/>
      <stop offset="100%" stop-color="#c38b63"/>
    </linearGradient>
    <linearGradient id="vestGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1f6f5c"/>
      <stop offset="100%" stop-color="#114237"/>
    </linearGradient>
    <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2b2625"/>
      <stop offset="100%" stop-color="#110f0f"/>
    </linearGradient>
    <clipPath id="portraitClip">
      <circle cx="256" cy="256" r="242"/>
    </clipPath>
  </defs>

  <g clip-path="url(#portraitClip)">
    <!-- Soft Studio Background & Subtle Glasshouse Arch Lines -->
    <rect width="512" height="512" fill="url(#bgGrad)"/>
    <circle cx="256" cy="212" r="185" fill="${p.halo}"/>
    <g opacity="0.14" stroke="#a7f3d0" stroke-width="3" fill="none">
      <path d="M 40 240 L 256 125 L 472 240"/>
      <line x1="130" y1="192" x2="130" y2="490"/>
      <line x1="382" y1="192" x2="382" y2="490"/>
      <line x1="40" y1="240" x2="472" y2="240"/>
    </g>

    <!-- Shoulders, Collared Lab Shirt & Practical Agritech Vest -->
    <path d="M 68 512 C 74 410 132 362 204 352 L 308 352 C 380 362 438 410 444 512 Z" fill="url(#shirtGrad)"/>
    <path d="M 102 512 C 110 416 148 368 202 356 L 236 426 L 256 446 L 276 426 L 310 356 C 364 368 402 416 410 512 Z" fill="url(#vestGrad)"/>
    <!-- Vest Lapels & Stitching -->
    <path d="M 202 356 L 256 446 L 310 356" fill="none" stroke="#34d399" stroke-width="3" opacity="0.45"/>
    <path d="M 218 352 L 256 408 L 294 352" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
    <!-- Practical ID Badge on Vest -->
    <g transform="translate(154, 424)">
      <rect x="0" y="0" width="52" height="32" rx="6" fill="#ecfdf5" stroke="#047857" stroke-width="2.5"/>
      <rect x="6" y="7" width="14" height="18" rx="3" fill="#059669"/>
      <line x1="25" y1="11" x2="45" y2="11" stroke="#065f46" stroke-width="3" stroke-linecap="round"/>
      <line x1="25" y1="19" x2="41" y2="19" stroke="#64748b" stroke-width="2.5" stroke-linecap="round"/>
    </g>

    <!-- Neck & Shadow -->
    <path d="M 222 308 L 222 368 Q 256 396 290 368 L 290 308 Z" fill="url(#neckGrad)"/>
    <ellipse cx="256" cy="322" rx="34" ry="18" fill="rgba(78, 42, 22, 0.35)"/>

    <!-- Ears -->
    <ellipse cx="163" cy="236" rx="15" ry="24" fill="#c08860" stroke="#945e3b" stroke-width="2.5"/>
    <ellipse cx="349" cy="236" rx="15" ry="24" fill="#c08860" stroke="#945e3b" stroke-width="2.5"/>

    <!-- Head Shape (Warm Indonesian Adult Proportions) -->
    <path d="M 168 186 C 168 112 344 112 344 186 L 342 252 C 340 308 296 340 256 340 C 216 340 172 308 170 252 Z" fill="url(#skinGrad)"/>
    <!-- Soft Cheek Warmth -->
    <ellipse cx="204" cy="264" rx="20" ry="11" fill="rgba(217, 108, 90, 0.16)"/>
    <ellipse cx="308" cy="264" rx="20" ry="11" fill="rgba(217, 108, 90, 0.16)"/>

    <!-- Hair (Neat Side-Parted Dark Indonesian Hair with Soft Highlight) -->
    <path d="M 164 204 C 154 142 192 92 258 92 C 324 92 358 142 348 204 C 343 166 322 148 294 146 C 254 144 222 152 194 166 C 178 174 170 186 164 204 Z" fill="url(#hairGrad)"/>
    <path d="M 206 118 Q 258 100 310 124" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="7" stroke-linecap="round"/>

    <!-- Eyebrows -->
    <path d="${p.browL}" fill="none" stroke="#1f1918" stroke-width="7.5" stroke-linecap="round"/>
    <path d="${p.browR}" fill="none" stroke="#1f1918" stroke-width="7.5" stroke-linecap="round"/>

    <!-- Eyes + Friendly Specular Catchlights -->
    <g>
      <ellipse cx="215" cy="225" rx="16" ry="${p.eyeHeight}" fill="#ffffff"/>
      <ellipse cx="297" cy="225" rx="16" ry="${p.eyeHeight}" fill="#ffffff"/>
      <circle cx="216" cy="${p.pupilY}" r="7.5" fill="#231815"/>
      <circle cx="298" cy="${p.pupilY}" r="7.5" fill="#231815"/>
      <circle cx="219" cy="${p.pupilY - 2.5}" r="2.6" fill="#ffffff"/>
      <circle cx="301" cy="${p.pupilY - 2.5}" r="2.6" fill="#ffffff"/>
      <path d="M 198 223 Q 215 213 232 223" fill="none" stroke="#231815" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 280 223 Q 297 213 314 223" fill="none" stroke="#231815" stroke-width="3.2" stroke-linecap="round"/>
    </g>

    <!-- Slim Modern Technical Glasses -->
    <g fill="rgba(224, 242, 254, 0.1)" stroke="#1e293b" stroke-width="4.2">
      <rect x="184" y="206" width="60" height="40" rx="13"/>
      <rect x="268" y="206" width="60" height="40" rx="13"/>
      <path d="M 244 224 Q 256 218 268 224" fill="none"/>
      <line x1="168" y1="222" x2="184" y2="222"/>
      <line x1="328" y1="222" x2="344" y2="222"/>
    </g>

    <!-- Subtle Nose Shading -->
    <path d="M 256 226 L 252 256 Q 256 264 265 258" fill="none" stroke="#9b6543" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- Mouth -->
    <path d="${p.mouth}" fill="${p.mouthFill}" stroke="#7f3b2f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>

    ${p.hand}
    ${p.badge}
  </g>

  <!-- Crisp Circular Frame Ring -->
  <circle cx="256" cy="256" r="242" fill="none" stroke="${p.ring}" stroke-width="10"/>
  <circle cx="256" cy="256" r="234" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
</svg>
</body>
</html>`;
}

function buildBackdropSvg(kind) {
  const configs = {
    workshop_station: {
      title: 'ENGINEERING WORKSHOP • MEJA PERAKITAN PERANGKAT IoT',
      gradA: '#132a24',
      gradB: '#081512',
      accent: '#34d399',
      extra: `
        <!-- Daylight Glasshouse Window looking out to Option D Greenhouse -->
        <rect x="74" y="62" width="460" height="236" rx="14" fill="#1b3c33" stroke="#476c63" stroke-width="4"/>
        <path d="M 120 264 L 304 148 L 488 264" fill="none" stroke="#6ee7b7" stroke-width="3" opacity="0.35"/>
        <line x1="226" y1="62" x2="226" y2="298" stroke="#476c63" stroke-width="3"/>
        <line x1="380" y1="62" x2="380" y2="298" stroke="#476c63" stroke-width="3"/>
        <!-- Pegboard Tool Wall -->
        <rect x="576" y="62" width="630" height="236" rx="14" fill="#10221e" stroke="#2d5249" stroke-width="3"/>
        ${Array.from({ length: 14 }, (_, c) =>
          Array.from({ length: 5 }, (_, r) => `<circle cx="${612 + c * 42}" cy="${98 + r * 40}" r="3" fill="#3b6b60" opacity="0.55"/>`).join('')
        ).join('')}
        <!-- Pegboard Silhouettes: Multimeter, Wrench, Screwdrivers, Spool -->
        <rect x="640" y="106" width="84" height="126" rx="10" fill="#1d3d35" stroke="#34d399" stroke-width="2.5" opacity="0.8"/>
        <rect x="656" y="122" width="52" height="34" rx="4" fill="#0d221d"/>
        <circle cx="682" cy="190" r="20" fill="#0d221d" stroke="#34d399" stroke-width="2"/>
        <rect x="780" y="104" width="14" height="118" rx="6" fill="#38bdf8" opacity="0.5"/>
        <rect x="816" y="114" width="14" height="108" rx="6" fill="#f59e0b" opacity="0.5"/>
        <rect x="852" y="108" width="14" height="114" rx="6" fill="#34d399" opacity="0.5"/>
        <!-- Component Storage Bins -->
        <rect x="920" y="112" width="110" height="54" rx="8" fill="#18342d" stroke="#2f5f53" stroke-width="2"/>
        <rect x="1046" y="112" width="110" height="54" rx="8" fill="#18342d" stroke="#2f5f53" stroke-width="2"/>
        <rect x="920" y="182" width="110" height="54" rx="8" fill="#18342d" stroke="#2f5f53" stroke-width="2"/>
        <rect x="1046" y="182" width="110" height="54" rx="8" fill="#18342d" stroke="#2f5f53" stroke-width="2"/>
        <!-- Heavy ESD Workbench Surface in Perspective -->
        <polygon points="32,462 1248,462 1280,720 0,720" fill="#122723" stroke="#2a574d" stroke-width="3"/>
        <polygon points="104,496 1176,496 1210,680 70,680" fill="#0c1c19" stroke="#34d399" stroke-width="2" opacity="0.7"/>
        ${Array.from({ length: 10 }, (_, i) => `<line x1="${180 + i * 96}" y1="496" x2="${150 + i * 102}" y2="680" stroke="#245348" stroke-width="1.2" opacity="0.45"/>`).join('')}
      `,
    },
    control_box_wiring: {
      title: 'CONTROL PANEL ENCLOSURE • DIN-RAIL & TERMINAL WIRING',
      gradA: '#112627',
      gradB: '#071415',
      accent: '#38bdf8',
      extra: `
        <!-- Steel IP65 Backplate + DIN Rails -->
        <rect x="84" y="64" width="1112" height="592" rx="22" fill="#0e1f22" stroke="#2b555c" stroke-width="5"/>
        <rect x="112" y="92" width="1056" height="536" rx="14" fill="#0a1618" stroke="#1e3c42" stroke-width="3"/>
        <!-- Horizontal Aluminum DIN Rails -->
        <rect x="148" y="212" width="984" height="32" rx="4" fill="#1f3b40" stroke="#4c7a82" stroke-width="2"/>
        <rect x="148" y="456" width="984" height="32" rx="4" fill="#1f3b40" stroke="#4c7a82" stroke-width="2"/>
        <!-- Slotted Cable Duct Channels -->
        <rect x="148" y="132" width="984" height="44" rx="6" fill="#13292e" stroke="#29525a" stroke-width="2"/>
        <rect x="148" y="536" width="984" height="44" rx="6" fill="#13292e" stroke="#29525a" stroke-width="2"/>
        ${Array.from({ length: 24 }, (_, i) => `<rect x="${170 + i * 40}" y="140" width="16" height="28" rx="3" fill="#091619"/><rect x="${170 + i * 40}" y="544" width="16" height="28" rx="3" fill="#091619"/>`).join('')}
        <!-- Subtle Schematic Grid & Corner Mounting Bolts -->
        <circle cx="132" cy="112" r="10" fill="#2c4e54" stroke="#6ea5ad" stroke-width="2"/>
        <circle cx="1148" cy="112" r="10" fill="#2c4e54" stroke="#6ea5ad" stroke-width="2"/>
        <circle cx="132" cy="608" r="10" fill="#2c4e54" stroke="#6ea5ad" stroke-width="2"/>
        <circle cx="1148" cy="608" r="10" fill="#2c4e54" stroke="#6ea5ad" stroke-width="2"/>
      `,
    },
    control_room: {
      title: 'CONTROL ROOM • JARINGAN LOKAL & BROKER MQTT VIRTUAL',
      gradA: '#102431',
      gradB: '#07121a',
      accent: '#22d3ee',
      extra: `
        <!-- Observation Glass Window to Greenhouse -->
        <rect x="74" y="60" width="760" height="310" rx="16" fill="#132e3b" stroke="#2c5b6e" stroke-width="4"/>
        <path d="M 140 340 L 454 150 L 768 340" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.32"/>
        <line x1="326" y1="60" x2="326" y2="370" stroke="#2c5b6e" stroke-width="3"/>
        <line x1="580" y1="60" x2="580" y2="370" stroke="#2c5b6e" stroke-width="3"/>
        <!-- Network Server & MQTT Rack on Right -->
        <rect x="874" y="60" width="332" height="470" rx="16" fill="#0c1c26" stroke="#254c5e" stroke-width="4"/>
        ${Array.from({ length: 6 }, (_, r) => `
          <rect x="900" y="${96 + r * 66}" width="280" height="46" rx="8" fill="#132b3a" stroke="#2a576d" stroke-width="2"/>
          <circle cx="924" cy="${119 + r * 66}" r="5" fill="${r % 2 === 0 ? '#34d399' : '#38bdf8'}"/>
          <circle cx="944" cy="${119 + r * 66}" r="5" fill="#22d3ee" opacity="0.6"/>
          <rect x="974" y="${112 + r * 66}" width="184" height="14" rx="4" fill="#0b1821"/>
        `).join('')}
        <!-- Monitoring Desk Console -->
        <polygon points="44,496 840,496 870,720 14,720" fill="#0e222e" stroke="#285468" stroke-width="3"/>
        <!-- Subtle Signal Wave Arcs -->
        <path d="M 454 240 m -80 0 a 80 80 0 1 0 160 0" fill="none" stroke="#22d3ee" stroke-width="2" opacity="0.22"/>
        <path d="M 454 240 m -130 0 a 130 130 0 1 0 260 0" fill="none" stroke="#22d3ee" stroke-width="2" opacity="0.14"/>
      `,
    },
    testing_station: {
      title: 'ALGORITHM, CODING & RELIABILITY TESTING STATION',
      gradA: '#13242f',
      gradB: '#081218',
      accent: '#10b981',
      extra: `
        <!-- Precision Engineering Grid -->
        ${Array.from({ length: 20 }, (_, i) => `<line x1="${64 * i}" y1="0" x2="${64 * i}" y2="720" stroke="#1e424e" stroke-width="1" opacity="0.45"/>`).join('')}
        ${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="${64 * i}" x2="1280" y2="${64 * i}" stroke="#1e424e" stroke-width="1" opacity="0.45"/>`).join('')}
        <!-- Oscilloscope / Hysteresis Waveform Backdrop -->
        <rect x="86" y="88" width="1108" height="270" rx="18" fill="rgba(10, 24, 30, 0.72)" stroke="#24535c" stroke-width="3"/>
        <line x1="120" y1="168" x2="1160" y2="168" stroke="#38bdf8" stroke-width="2" stroke-dasharray="10 8" opacity="0.4"/>
        <line x1="120" y1="278" x2="1160" y2="278" stroke="#f59e0b" stroke-width="2" stroke-dasharray="10 8" opacity="0.4"/>
        <path d="M 120 296 C 240 296 290 144 420 148 C 540 152 600 264 720 260 C 850 256 910 156 1030 162 L 1160 218" fill="none" stroke="#34d399" stroke-width="5" opacity="0.55"/>
        <!-- Diagnostics Bench Panels -->
        <rect x="86" y="400" width="534" height="240" rx="16" fill="rgba(10, 24, 30, 0.7)" stroke="#24535c" stroke-width="2.5"/>
        <rect x="660" y="400" width="534" height="240" rx="16" fill="rgba(10, 24, 30, 0.7)" stroke="#24535c" stroke-width="2.5"/>
        <path d="M 134 560 L 210 560 L 210 476 L 340 476 L 340 560 L 456 560 L 456 476 L 570 476" fill="none" stroke="#38bdf8" stroke-width="4" opacity="0.38"/>
        <circle cx="927" cy="520" r="68" fill="none" stroke="#10b981" stroke-width="5" stroke-dasharray="300 120" opacity="0.35"/>
      `,
    },
  };
  const c = configs[kind];
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>
  html, body { margin: 0; padding: 0; width: 1280px; height: 720px; overflow: hidden; }
</style></head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="stageGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.gradA}"/>
      <stop offset="100%" stop-color="${c.gradB}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="22%" r="60%">
      <stop offset="0%" stop-color="${c.accent}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${c.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#stageGrad)"/>
  <rect width="1280" height="720" fill="url(#glow)"/>
  ${c.extra}
</svg>
</body>
</html>`;
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

async function run() {
  const { browser } = await launchPortableChromium();
  const manifest = [];
  try {
    const expressions = ['neutral', 'explaining', 'concerned', 'approving'];
    const ctxChar = await browser.newContext({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
    const pageChar = await ctxChar.newPage();

    for (const exp of expressions) {
      const pngPath = path.join(tmpDir, `chr_supervisor_${exp}.png`);
      const webpPath = path.join(charDir, `chr_supervisor_${exp}.webp`);
      await pageChar.setContent(buildSupervisorSvg(exp), { waitUntil: 'load' });
      await pageChar.screenshot({ path: pngPath, omitBackground: true });
      execFileSync('cwebp', ['-quiet', '-q', '84', '-alpha_q', '90', pngPath, '-o', webpPath]);
      manifest.push({
        category: 'character',
        file: `app/public/assets/characters/chr_supervisor_${exp}.webp`,
        label: `CHR-002 (${exp})`,
        dims: '512x512',
        bytes: fs.statSync(webpPath).size,
        sha256: sha256(webpPath),
        previewDataUri: `data:image/png;base64,${fs.readFileSync(pngPath).toString('base64')}`,
      });
    }
    await ctxChar.close();

    const backdrops = [
      { key: 'workshop_station', id: 'BG-008' },
      { key: 'control_box_wiring', id: 'BG-009' },
      { key: 'control_room', id: 'BG-010' },
      { key: 'testing_station', id: 'BG-011' },
    ];
    const ctxBg = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const pageBg = await ctxBg.newPage();

    for (const bg of backdrops) {
      const pngPath = path.join(tmpDir, `bg_${bg.key}_v001.png`);
      const webpPath = path.join(bgDir, `bg_${bg.key}_v001.webp`);
      await pageBg.setContent(buildBackdropSvg(bg.key), { waitUntil: 'load' });
      await pageBg.screenshot({ path: pngPath });
      execFileSync('cwebp', ['-quiet', '-q', '80', pngPath, '-o', webpPath]);
      manifest.push({
        category: 'backdrop',
        file: `app/public/assets/backdrops/bg_${bg.key}_v001.webp`,
        label: `${bg.id} (${bg.key})`,
        dims: '1280x720',
        bytes: fs.statSync(webpPath).size,
        sha256: sha256(webpPath),
        previewDataUri: `data:image/png;base64,${fs.readFileSync(pngPath).toString('base64')}`,
      });
    }
    await ctxBg.close();

    // Render 4x2 Visual Proof Sheet
    const ctxProof = await browser.newContext({ viewport: { width: 1600, height: 880 }, deviceScaleFactor: 1 });
    const pageProof = await ctxProof.newPage();
    const cardsHtml = manifest
      .map(
        (m) => `
      <div class="card">
        <div class="thumb ${m.category}"><img src="${m.previewDataUri}" /></div>
        <div class="meta"><strong>${m.label}</strong><span>${m.dims} • ${(m.bytes / 1024).toFixed(1)} KB</span></div>
      </div>`
      )
      .join('');
    await pageProof.setContent(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
        body { margin: 0; padding: 24px; background: #0a1714; color: #e2f1ec; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
        h1 { margin: 0 0 6px; font-size: 22px; }
        p { margin: 0 0 18px; color: #9ec5ba; font-size: 13px; }
        .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .card { background: #102420; border: 1px solid #264f45; border-radius: 14px; padding: 12px; }
        .thumb { display: flex; align-items: center; justify-content: center; background: #081310; border-radius: 10px; overflow: hidden; height: 280px; }
        .thumb.character img { width: 240px; height: 240px; object-fit: contain; }
        .thumb.backdrop img { width: 100%; height: 100%; object-fit: cover; }
        .meta { display: flex; justify-content: space-between; margin-top: 10px; font-size: 12px; color: #b7ded2; }
      </style></head><body>
        <h1>CP09 Final Asset Production — Proof Sheet (4 Supervisor Expressions + 4 Station Backdrops • Rp0)</h1>
        <p>Master Visual Opsi D Cohesive • Total 8 Aset Baru (${(manifest.reduce((s, x) => s + x.bytes, 0) / 1024).toFixed(1)} KB WebP)</p>
        <div class="grid">${cardsHtml}</div>
      </body></html>`,
      { waitUntil: 'load' }
    );
    await pageProof.screenshot({ path: path.join(proofDir, 'CP09_ASSETS_PROOF_SHEET.png') });
    await ctxProof.close();
  } finally {
    await browser.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log(
    JSON.stringify(
      {
        status: 'RENDERED_CP09_ASSETS',
        count: manifest.length,
        totalBytes: manifest.reduce((s, x) => s + x.bytes, 0),
        assets: manifest.map(({ previewDataUri, ...rest }) => rest),
      },
      null,
      2
    )
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
