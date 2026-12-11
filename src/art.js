// 小插画:收集卡正面和小游戏里用的图标。全部是代码拼出来的 SVG,不依赖图片文件,放大不糊。
const svg = (body, vb = '0 0 120 120') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const INK = '#4a2a14';
const n1 = (v) => +v.toFixed(1);

const oliveAt = (cx, cy, rot, fill) =>
  `<g transform="rotate(${rot} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="16" ry="24" fill="${fill}" stroke="#3f5218" stroke-width="3"/><ellipse cx="${cx - 6}" cy="${cy - 9}" rx="4" ry="8" fill="#e3eeaa" opacity=".75"/></g>`;

function fan() {
  let ribs = '';
  for (let i = 0; i <= 10; i++) {
    const a = ((-168 + i * 15.6) * Math.PI) / 180;
    ribs += `M60 97L${n1(60 + 41 * Math.cos(a))} ${n1(54 + 38 * Math.sin(a))}`;
  }
  return svg(
    `<path d="M60 96V116" stroke="#8a5a2a" stroke-width="8" stroke-linecap="round"/>
    <path d="M60 99C24 97 12 62 19 44C29 15 91 15 101 44C108 62 96 97 60 99z" fill="#dfbf74" stroke="#8a5a2a" stroke-width="4"/>
    <path d="${ribs}" stroke="#b98f44" stroke-width="1.6" fill="none"/>
    <path d="M22 52Q60 34 98 52M27 72Q60 56 93 72" stroke="#b98f44" stroke-width="1.6" fill="none"/>
    <text x="60" y="64" text-anchor="middle" font-size="21" font-family="STKaiti,KaiTi,serif" font-weight="bold" fill="#a02818">痴扇</text>`
  );
}

function manchu() {
  const C = ['#c8372d', '#2f6fb0', '#3d8a4a', '#e2b33a'];
  let s = `<rect x="20" y="8" width="80" height="104" rx="3" fill="#5a3018"/>`;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const x = 26 + c * 23.4, y = 14 + r * 23.6, edge = r === 0 || r === 3 || c !== 1;
      s += `<rect x="${n1(x)}" y="${n1(y)}" width="21" height="21" fill="${edge ? C[(r + c * 2) % 4] : '#f3ecd8'}"/>`;
      if (!edge) s += `<path d="M${n1(x + 10.5)} ${n1(y + 3)}l7.5 7.5l-7.5 7.5l-7.5-7.5z" fill="${C[r % 4]}"/>`;
    }
  }
  return svg(s + `<path d="M26 14L52 40M68 14L94 40" stroke="#fff" stroke-width="5" opacity=".18"/>`);
}

function rickshaw() {
  let spokes = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    spokes += `M72 84L${n1(72 + 23 * Math.cos(a))} ${n1(84 + 23 * Math.sin(a))}`;
  }
  return svg(
    `<path d="M88 50Q96 14 52 14L46 24Q78 22 78 50z" fill="#2c2c34" stroke="#111" stroke-width="2"/>
    <path d="M46 72H90V50Q68 44 46 50z" fill="#1c1c22"/>
    <rect x="52" y="52" width="32" height="10" rx="3" fill="#a8322a"/>
    <path d="M48 70L8 80M48 76L30 96" stroke="#7a4a22" stroke-width="5" stroke-linecap="round"/>
    <path d="${spokes}" stroke="#7a2a22" stroke-width="1.6"/>
    <circle cx="72" cy="84" r="24" fill="none" stroke="#1c1410" stroke-width="5"/>
    <circle cx="72" cy="84" r="4.5" fill="#c9a24a" stroke="#1c1410" stroke-width="2"/>`
  );
}

const steam = (xs, y) =>
  xs.map((x) => `<path d="M${x} ${y}q-6-8 0-16t0-16" stroke="#b9a58a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`).join('');

export const ART = {
  olive: svg(
    `<path d="M60 32C62 14 82 8 98 14C92 30 76 36 60 32z" fill="#5c8a3a" stroke="#3f5218" stroke-width="3"/>
    <path d="M60 38V22" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    ${oliveAt(40, 78, -20, '#7f9a3a')}${oliveAt(82, 80, 22, '#8aa640')}${oliveAt(60, 64, 0, '#9ab84e')}`
  ),
  fan: fan(),
  window: manchu(),
  qipao: svg(
    `<path d="M49 12h22l5 9l22 11l-7 17l-13-6c-2 12 0 20 7 34l5 37h-60l5-37c7-14 9-22 7-34l-13 6l-7-17l22-11z" fill="#27407a" stroke="#14244a" stroke-width="3" stroke-linejoin="round"/>
    <path d="M49 12q11 9 22 0" fill="none" stroke="#c9302a" stroke-width="4"/>
    <path d="M60 19q16 4 19 24" stroke="#c9302a" stroke-width="2.5" fill="none"/>
    ${[[52, 58], [70, 84], [46, 98], [68, 104], [72, 62], [56, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#d8463a"/><circle cx="${x}" cy="${y}" r="1.8" fill="#f4d580"/>`).join('')}`
  ),
  tea: svg(
    `${steam([44, 60, 76], 50)}
    <path d="M20 62h80c0 28-17 42-40 42s-40-14-40-42z" fill="#f3ead6" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="60" cy="62" rx="40" ry="9" fill="#4a2a14" stroke="${INK}" stroke-width="4"/>
    <path d="M27 78q33 14 66 0" stroke="#2f5fa0" stroke-width="3" fill="none"/>
    <path d="M52 62q8-6 16 0q-8 5-16 0z" fill="#6a8a3a"/>
    <path d="M44 104h32v6h-32z" fill="#f3ead6" stroke="${INK}" stroke-width="3"/>`
  ),
  rickshaw: rickshaw(),
  congee: svg(
    `${steam([46, 62, 78], 44)}
    <path d="M16 58h88c0 30-19 44-44 44s-44-14-44-44z" fill="#fbf6ea" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="60" cy="58" rx="44" ry="11" fill="#fffdf4" stroke="${INK}" stroke-width="4"/>
    <path d="M40 56q6-5 12 0" stroke="#f08a6a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M70 60q6-5 12 0" stroke="#f08a6a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="58" cy="60" rx="4" ry="2.6" fill="#c99a5a"/><ellipse cx="50" cy="63" rx="4" ry="2.6" fill="#c99a5a"/>
    <path d="M62 54l6-2M32 60l6 1M84 56l5-2M56 66l5 1" stroke="#4f9a3a" stroke-width="3" stroke-linecap="round"/>
    <path d="M25 76q35 16 70 0" stroke="#c9302a" stroke-width="3" fill="none"/>
    <path d="M90 34L112 20" stroke="#b98f44" stroke-width="5" stroke-linecap="round"/>`
  ),
  opera: svg(
    `<path d="M22 44v26M98 44v26" stroke="#d8463a" stroke-width="3"/>
    <path d="M30 56C22 16 98 16 90 56L82 48H38z" fill="#1c1c22"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${30 + i * 10}" cy="${n1(38 - Math.sin((i / 6) * Math.PI) * 13)}" r="5" fill="${['#e2b33a', '#2f8fc0', '#e2b33a', '#c8372d', '#e2b33a', '#2f8fc0', '#e2b33a'][i]}" stroke="#7a5a12" stroke-width="1.5"/>`).join('')}
    <circle cx="22" cy="42" r="9" fill="#d8463a"/><circle cx="98" cy="42" r="9" fill="#d8463a"/>
    <ellipse cx="60" cy="72" rx="25" ry="31" fill="#fbeee0" stroke="${INK}" stroke-width="3"/>
    <path d="M38 67q11-12 21 0q-11 7-21 0zM61 67q10-12 21 0q-10 7-21 0z" fill="#e8798a" opacity=".85"/>
    <path d="M41 67q8-6 15 0M64 67q7-6 15 0" stroke="#1c1c22" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M38 58q10-8 19-3M63 55q9-5 19 3" stroke="#1c1c22" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M54 90q6-4 12 0q-6 6-12 0z" fill="#c9302a"/>`
  ),
  cigar: svg(
    `<path d="M14 56L26 22H110L98 56z" fill="#9a6232" stroke="#3a2010" stroke-width="3" stroke-linejoin="round"/>
    <path d="M34 30H98L92 48H28z" fill="#e9d6a4" stroke="#8a6a3a" stroke-width="1.5"/>
    <rect x="14" y="56" width="84" height="46" rx="3" fill="#7a4a22" stroke="#3a2010" stroke-width="3"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${21 + i * 14.5}" y="62" width="11" height="34" rx="5" fill="#8a5a30" stroke="#4a2a14" stroke-width="1.5"/><rect x="${21 + i * 14.5}" y="72" width="11" height="6" fill="#e2b33a" stroke="#8a2a1a" stroke-width="1"/>`).join('')}`
  ),
};

// ---- 小游戏里的图标 ----
function tray() {
  let weave = '';
  for (let i = -5; i <= 5; i++) {
    const o = i * 16, h = n1(Math.sqrt(Math.max(0, 92 * 92 - o * o)));
    weave += `M${100 + o} ${100 - h}V${100 + h}M${100 - h} ${100 + o}H${100 + h}`;
  }
  return svg(
    `<circle cx="100" cy="100" r="96" fill="#b98f44" stroke="#7a5a22" stroke-width="5"/>
    <circle cx="100" cy="100" r="86" fill="#e4cf94"/>
    <path d="${weave}" stroke="#c9ae6a" stroke-width="2.5"/>
    <circle cx="100" cy="100" r="86" fill="none" stroke="#a37d38" stroke-width="3"/>`,
    '0 0 200 200'
  );
}

function drum() {
  let studs = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    studs += `<circle cx="${n1(100 + 88 * Math.cos(a))}" cy="${n1(100 + 88 * Math.sin(a))}" r="4.5" fill="#e2b33a"/>`;
  }
  return svg(
    `<circle cx="100" cy="100" r="96" fill="#a8322a" stroke="#5a1410" stroke-width="5"/>${studs}
    <circle cx="100" cy="100" r="76" fill="#f3e6c8" stroke="#8a6a3a" stroke-width="3"/>
    <circle cx="100" cy="100" r="30" fill="none" stroke="#d9c69a" stroke-width="3"/>`,
    '0 0 200 200'
  );
}

const flower = (cx, cy, r, n, petal, core) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360;
    s += `<ellipse cx="${cx}" cy="${cy - r * 0.62}" rx="${n1(r * 0.24)}" ry="${n1(r * 0.42)}" fill="${petal}" transform="rotate(${a} ${cx} ${cy})"/>`;
  }
  return s + `<circle cx="${cx}" cy="${cy}" r="${n1(r * 0.28)}" fill="${core}"/>`;
};

export const ICON = {
  olive: svg(
    `<ellipse cx="20" cy="28" rx="15" ry="23" fill="#8aa640" stroke="#3f5218" stroke-width="3"/><ellipse cx="14" cy="19" rx="4" ry="8" fill="#e3eeaa" opacity=".75"/>`,
    '0 0 40 56'
  ),
  tray: tray(),
  drum: drum(),
  // 老式炭熨斗
  iron: svg(
    `<path d="M10 62H96L84 34H34C18 36 12 50 10 62z" fill="#5a5e66" stroke="#22252a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M10 62H96V72H10z" fill="#8a8e96" stroke="#22252a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M38 34V18H80V34" fill="none" stroke="#22252a" stroke-width="5"/>
    <rect x="32" y="10" width="54" height="11" rx="5.5" fill="#7a4a22" stroke="#3a2010" stroke-width="3"/>
    <circle cx="46" cy="48" r="3" fill="#f08a3a"/><circle cx="60" cy="48" r="3" fill="#f08a3a"/><circle cx="74" cy="48" r="3" fill="#f08a3a"/>`,
    '0 0 106 80'
  ),
  crease: svg(`<path d="M4 14L16 6L28 14L40 6L52 14L64 6L76 14" fill="none" stroke="#0e1a3a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 20L16 12L28 20L40 12L52 20L64 12L76 20" fill="none" stroke="#6f86c0" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 80 26'),
  // 客人:只有头和肩的剪影
  person: (coat, hat) =>
    svg(
      `<path d="M12 100C12 72 30 62 50 62S88 72 88 100z" fill="${coat}" stroke="${INK}" stroke-width="3"/>
      <circle cx="50" cy="40" r="22" fill="#f2cda0" stroke="${INK}" stroke-width="3"/>
      ${hat ? `<path d="M24 34Q50 4 76 34z" fill="${hat}" stroke="${INK}" stroke-width="3"/><path d="M16 35H84" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` : `<path d="M28 36Q50 8 72 36Q50 24 28 36z" fill="#1c140e"/>`}
      <circle cx="42" cy="43" r="2.4" fill="${INK}"/><circle cx="58" cy="43" r="2.4" fill="${INK}"/>
      <path d="M43 52q7 5 14 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
      '0 0 100 100'
    ),
  flag: svg(`<path d="M10 4V76" stroke="#5a3018" stroke-width="5" stroke-linecap="round"/><path d="M12 6H56L44 20L56 34H12z" fill="#c04030" stroke="#7a1a10" stroke-width="2"/>`, '0 0 60 80'),
  herbs: {
    jyh: svg(`<path d="M18 50Q28 30 22 10M30 50Q34 28 42 12M40 50Q50 34 54 22" stroke="#f1e2a0" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M18 50Q28 30 22 10M30 50Q34 28 42 12" stroke="#fffbe8" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M12 50H46" stroke="#6a8a3a" stroke-width="5" stroke-linecap="round"/>`, '0 0 60 60'),
    jh: svg(flower(30, 30, 24, 14, '#f2c93a', '#c98a1a'), '0 0 60 60'),
    xkc: svg(`<path d="M30 56V40" stroke="#6a5a2a" stroke-width="4" stroke-linecap="round"/>${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${24 + (i % 2) * 12}" cy="${38 - i * 7}" rx="9" ry="6" fill="#8a5a3a" stroke="#4a2a14" stroke-width="1.5"/>`).join('')}<ellipse cx="30" cy="6" rx="6" ry="5" fill="#9a6a44" stroke="#4a2a14" stroke-width="1.5"/>`, '0 0 60 60'),
    gc: svg(`${[[20, 22, -20], [40, 26, 15], [28, 42, 5]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="15" ry="9" fill="#e3c483" stroke="#8a6a2a" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="8" ry="4" fill="none" stroke="#b9944a" stroke-width="1.5"/></g>`).join('')}`, '0 0 60 60'),
  },
};
