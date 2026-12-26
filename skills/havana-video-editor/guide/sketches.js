// Layout sketches, personal copy: each 9:16 frame (90x160 units) is drawn over the owner's own photo (window.PHOTO).
// Plain 'r' grounds become photo slots and figures become photo or cutout slots; sketchSVG resolves both at render time,
// so the same sketch falls back to the original grey figure when the photo is switched off.
(function(){
  const R0 = (x, y, w, h, c, rx = 1.5, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}" ${ex}/>`;
  const R = (x, y, w, h, c, rx = 1.5, ex = '') => c === 'r' && !ex ? `<!--RR ${x} ${y} ${w} ${h} ${rx}-->` : R0(x, y, w, h, c, rx, ex);
  const O = (cx, cy, r, c, ex = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" class="${c}" ${ex}/>`;
  const E = (cx, cy, rx, ry, c, ex = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" class="${c}" ${ex}/>`;
  const P = (d, c, ex = '') => `<path d="${d}" class="${c}" ${ex}/>`;
  const FONT = { heavy: "font-family:'Inter Tight',sans-serif;font-weight:800", sans: "font-family:Inter,sans-serif;font-weight:600",
    serif: "font-family:'Instrument Serif',serif;font-style:italic", caps: "font-family:Georgia,serif;letter-spacing:.06em",
    hand: "font-family:'Bradley Hand','Segoe Print','Comic Sans MS',cursive;font-weight:700" };
  const T = (x, y, s, size, c, kind = 'heavy', anchor = 'middle') =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" class="${c}" style="${FONT[kind]}">${s}</text>`;
  const rot = (deg, cx, cy, inner) => `<g transform="rotate(${deg} ${cx} ${cy})">${inner}</g>`;
  const bg = c => R(0, 0, 90, 160, c, 0);
  // Plain figure: head centre (x, y), scale s, body down to `bottom`.
  const F0 = (x, y, s, c, b) =>
    P(`M${x - 28 * s} ${b} Q${x - 28 * s} ${y + 22 * s} ${x} ${y + 20 * s} Q${x + 28 * s} ${y + 22 * s} ${x + 28 * s} ${b} Z`, c) + O(x, y, 12 * s, c);
  const F = (x = 45, y = 96, s = 1, c = 'f', bottom) => `<!--F ${x} ${y} ${s} ${c.replace(/ /g, '_')} ${bottom ?? y + 64 * s}-->`;
  const D = () => bg('r') + F();
  const tile = (x, y, s, c, ex = '') => R(x, y, s, s, c, s * .26, ex);
  const lines = (x, y, w, n, gap = 4, c = 'm') => Array.from({ length: n }, (_, k) => R(x, y + k * gap, w * (k === n - 1 ? .6 : 1 - (k % 2) * .12), 1.6, c, .8)).join('');
  const photo = (x, y, w, h) => R(x, y, w, h, 'sky', 1) + P(`M${x} ${y + h} L${x + w * .35} ${y + h * .45} L${x + w * .6} ${y + h * .75} L${x + w * .75} ${y + h * .6} L${x + w} ${y + h} Z`, 'hill') + O(x + w * .75, y + h * .28, Math.min(w, h) * .1, 'a');
  const polaroid = (x, y, w, h, deg) => rot(deg, x + w / 2, y + h / 2, R(x, y, w, h, 'wh st', .8) + photo(x + 2, y + 2, w - 4, h - 9));
  const arrow = (d, c = 'sk') => P(d, c, 'fill="none" marker-end="url(#skah)"');
  const chk = (x, y, c = 'sg') => P(`M${x} ${y} l2 2 l4 -4.5`, c, 'fill="none"');
  const burst = (x, y) => P(`M${x - 4} ${y - 4} l-2.5 -2.5 M${x} ${y - 5.5} v-3.5 M${x + 4} ${y - 4} l2.5 -2.5`, 'sk', 'fill="none"');
  const star = (cx, cy, r, c) => P(`M${cx} ${cy - r} L${cx + r * .3} ${cy - r * .3} L${cx + r} ${cy} L${cx + r * .3} ${cy + r * .3} L${cx} ${cy + r} L${cx - r * .3} ${cy + r * .3} L${cx - r} ${cy} L${cx - r * .3} ${cy - r * .3} Z`, c);
  const X = (x, y, s) => P(`M${x} ${y} L${x + s} ${y + s} M${x + s} ${y} L${x} ${y + s}`, 'sx', 'fill="none"');
  const vig = () => R(0, 0, 90, 160, '', 0, 'fill="url(#skvig)"');
  const bubble = (x, y, w, h, c) => R(x, y, w, h, c, h / 2);
  const mini = (x, y, w, h) => R(x, y, w, h, 'r', 1) + F(x + w / 2, y + h * .55, w / 70, 'f', y + h);
  // Full-bleed split: graphic on a black top half, speaker below, edge to edge.
  const SPL = top => bg('r') + R(0, 0, 90, 80, 'k', 0) + top + F(45, 112, .75);

  window.SKETCH = {
    H1: bg('r') + T(45, 36, 'küçük bir satır', 6, 'wh', 'serif') + T(45, 56, 'İRİ BAŞLIK', 12.5, 'a ol', 'heavy') + F(45, 98, 1, 'f o'),
    H2: D() + [22, 33, 44].map((y, k) => bubble(14, y, 62, 9, 'wh st2') + tile(17, y + 1.5, 6, 'c' + (k + 1)) + R(26, y + 3.7, 34 - k * 4, 1.8, 'i', .9)).join(''),
    H3: D() + T(45, 36, 'SICAK', 12, 'cr ol', 'heavy') + T(45, 49, 'DAKTİLO', 9, 'cr ol', 'heavy') + R(24, 54, 42, 2.4, 'car', 1.2) + O(15, 26, 4, 'a') + O(76, 44, 4, 'pk'),
    H4: D() + T(45, 38, 'yumuşak küçük bir satır', 6.5, 'i', 'serif') + T(45, 56, 'kelime', 16, 'i', 'heavy'),
    H5: D() + R(10, 22, 70, 24, 'a', 3) + R(18, 29, 54, 3.5, 'i') + R(25, 36, 40, 3.5, 'i') + bubble(64, 50, 16, 7, 'd') + T(72, 55.2, '0-3 sn', 3.8, 'wh', 'sans'),
    H6: bg('r') + E(14, 42, 7, 10, 'sky') + E(76, 42, 7, 10, 'sky') + R(-4, 74, 24, 90, 'seat', 6) + R(70, 74, 24, 90, 'seat', 6) + F() + bubble(20, 20, 50, 7, 'wh'),
    H7: D() + bubble(10, 20, 70, 9, 'wh') + T(45, 26.2, 'Hangisi daha iyi?', 5.4, 'i', 'sans') + tile(21, 34, 12, 'c1') + tile(39, 34, 12, 'c2') + tile(57, 34, 12, 'c3'),
    H8: bg('y') + T(45, 20, 'İŞİN SIRRI', 5, 'i', 'hand') + T(45, 32, 'claude ile kurgu.', 8, 'i', 'heavy') + R(17, 40, 56, 78, 'wh', 2) + mini(19, 42, 52, 74) + bubble(26, 108, 44, 10, 'wh st') + O(31, 113, 2.5, 'm') + R(35, 112, 30, 2, 'm', 1),
    H9: D() + tile(16, 22, 20, 'c2') + tile(54, 22, 20, 'c1') + X(13, 19, 26),
    H10: D() + T(45, 34, 'VERİMLİ BİR', 10, 'wh ol', 'heavy') + T(45, 46, 'YAPAY ZEKÂ GÜNÜ', 7.2, 'wh ol', 'caps'),
    C1: D() + T(45, 127, 'söylendikçe <tspan class="a">belirir</tspan>', 6.5, 'wh ol', 'sans'),
    C2: D() + T(45, 130, 'KELİME', 14, 'wh ol', 'heavy'),
    C3: D(),
    C4: D() + T(45, 128, 'küçük <tspan font-size="12" class="a">BÜYÜK</tspan> küçük', 6, 'wh ol', 'sans'),
    C5: D() + T(33, 128, 'kısa öbek', 6.5, 'wh ol', 'sans') + bubble(55, 121, 27, 9, 'wh') + T(68.5, 127.6, 'vurgu', 6, 'i', 'heavy'),
    C6: D() + T(45, 120, 'küçük beyaz satır', 6, 'wh ol', 'sans') + T(45, 132, 'VURGU SÖZLERİ', 8.6, 'a ol', 'heavy'),
    C7: D() + T(45, 118, 'A R A L I K L I   H A R F', 3.8, 'wh', 'sans') + T(45, 135, 'Serif', 17, 'wh', 'serif'),
    C8: D() + T(45, 113, 'ÇENENİN ALTINDA KÜÇÜK HARF', 3.6, 'wh ol', 'heavy'),
    C9: D() + T(10, 26, 'kelimeler', 6.5, 'wh ol', 'heavy', 'start') + T(20, 35, 'merdiven', 6.5, 'wh ol', 'heavy', 'start') + T(30, 44, 'gibi', 6.5, 'wh ol', 'heavy', 'start') + T(38, 60, 'iner', 13, 'ice', 'serif', 'start') + R(39, 63, 34, .9, 'ice', .4),
    C10: D() + T(44, 122, 'küçük ', 4.2, 'wh', 'sans', 'end') + T(45, 122, 'büyük', 7.5, 'wh', 'heavy', 'start'),
    L1: bg('r') + O(20, 40, 18, 'blur') + O(72, 60, 22, 'blur') + rot(-8, 23, 38, R(8, 28, 30, 22, 'wh st', 2) + lines(12, 33, 22, 3)) + rot(7, 69, 32, R(54, 22, 30, 22, 'wh st', 2) + lines(58, 27, 22, 3)) + tile(58, 54, 12, 'c3') + F(45, 100, 1, 'f o'),
    L2: bg('r') + R(0, 0, 90, 80, 'd', 0) + R(10, 12, 70, 56, 'wh', 2) + lines(16, 20, 54, 8) + F(45, 108, .8) + R(0, 79.5, 90, 1, 'wh', 0),
    L3: bg('b') + rot(-8, 24, 46, R(8, 26, 32, 40, 'wh st', 1.5) + R(10, 28, 28, 30, 'sky', 1)) + rot(6, 67, 49, R(52, 30, 30, 38, 'wh st', 1.5) + R(54, 32, 26, 28, 'pk', 1)) + star(14, 80, 5, 'a') + O(78, 82, 4, 'pk') + F(45, 102, 1, 'f o'),
    L4: D() + R(20, 22, 50, 28, 'wh st', 3) + lines(25, 28, 40, 4),
    L5: bg('r') + R(0, 0, 90, 60, 'wh', 0) + T(45, 24, 'alıntı, foto, kanıt', 6, 'i', 'sans') + lines(15, 32, 60, 4) + F(45, 104),
    L6: bg('r') + F(45, 120) + T(12, 30, 'tüm metin', 8, 'i', 'hand', 'start') + T(12, 43, 'burada durur', 8, 'i', 'hand', 'start') + R(12, 48, 46, 1, 'i', .5),
    L7: R(0, 0, 90, 27, 'd', 0) + R(14, 4, 62, 19, 'wh', 1.5) + lines(19, 8, 52, 3) + mini(0, 27, 90, 26) + R(0, 53, 90, 54, 'r', 0) + F(45, 84, .55, 'f', 107) + T(45, 68, 'İRİ', 10, 'a ol', 'heavy') + R(0, 107, 90, 53, 'd', 0) + R(10, 113, 70, 41, 'wh', 2) + lines(16, 119, 58, 7) + R(0, 53, 90, .8, 'wh', 0) + R(0, 106.5, 90, .8, 'wh', 0),
    L8: bg('cr') + R(8, 16, 74, 92, 'wh st', 3) + O(13, 21, 1.4, 'x') + O(17.5, 21, 1.4, 'a') + O(22, 21, 1.4, 'g') + lines(14, 30, 62, 12, 5) + rot(-8, 62, 128, R(46, 108, 32, 38, 'wh st', 1) + mini(49, 111, 26, 27)),
    L9: bg('pat') + T(45, 20, 'Kurgulayan', 8, 'i', 'serif') + R(6, 44, 28, 48, 'wh st', 2) + mini(8, 46, 24, 36) + T(20, 89, 'Öncesi', 4.5, 'i', 'sans') + R(38, 30, 46, 92, 'wh st', 2) + mini(40, 32, 42, 80) + T(61, 119, 'Sonrası', 5, 'i', 'sans'),
    P1: D() + R(10, 18, 70, 56, 'wh st', 2) + R(15, 23, 40, 3, 'i', 1) + R(14, 38, 56, 5, 'a', 1) + lines(15, 32, 60, 6, 3.4) + bubble(15, 64, 30, 6, 'd') + T(30, 68.2, 'kaynak · tarih', 3.6, 'wh', 'sans'),
    P2: D() + R(10, 20, 70, 44, 'd', 3) + P('M41 34 L52 42 L41 50 Z', 'wh') + bubble(14, 24, 24, 6, 'wh') + T(26, 28.2, 'Resmî', 3.8, 'i', 'sans'),
    P3: bg('r') + T(45, 72, '%87', 34, 'a ol', 'heavy') + F(45, 100, 1, 'f o'),
    P4: D() + R(12, 18, 66, 52, 'wh st', 3) + O(20, 27, 4, 'm') + R(27, 24.5, 24, 2, 'i', 1) + R(27, 28.5, 16, 1.6, 'm', .8) + lines(16, 37, 58, 4) + P('M18 62 c0 -2 3 -2 3 0 c0 -2 3 -2 3 0 c0 2 -3 4 -3 4 c0 0 -3 -2 -3 -4 Z', 'x'),
    P6: D() + polaroid(8, 20, 34, 38, -7) + polaroid(48, 24, 34, 38, 6),
    P7: bg('wh') + R(8, 20, 74, 90, 'st0', 1) + Array.from({ length: 8 }, (_, k) => R(8, 30 + k * 10, 74, .5, 'm', 0)).join('') + R(46, 60, 36, 10, 'a', 0, 'opacity=".7"') + T(64, 67.5, '₺4.210', 5.5, 'i', 'heavy') + P('M60 76 L60 90 L63.5 86.5 L66.5 93 L68.5 92 L65.5 85.5 L70 85.5 Z', 'i') + bubble(8, 116, 32, 7, 'd') + T(24, 120.8, 'kaynak', 4, 'wh', 'sans'),
    P8: bg('r') + R(6, 28, 78, 54, 'd', 3) + R(10, 32, 70, 46, 'wh', 1) + T(45, 60, '₺12.480', 12, 'i', 'heavy') + rot(-22, 62, 100, R(58, 64, 9, 70, 'f', 4.5)),
    V1: D() + [16, 38, 60].map((x, k) => tile(x, 22, 14, 'c' + (k + 1)) + R(x - 1, 39, 16, 2.4, 'wh', 1.2)).join(''),
    V2: D() + tile(10, 22, 16, 'c1') + tile(64, 22, 16, 'c2') + tile(37, 50, 16, 'c3') + arrow('M28 30 L60 30') + arrow('M20 40 Q22 56 34 57') + arrow('M56 58 Q68 56 71 42'),
    V3: D() + T(45, 52, 'Neden?', 19, 'wh ol', 'heavy'),
    V4: D() + tile(42, 18, 16, 'c2', 'opacity=".35"') + tile(40, 20, 16, 'c3', 'opacity=".6"') + tile(37, 22, 16, 'c1') + T(45, 52, 'her hafta', 8, 'wh ol', 'heavy'),
    V5: D() + [18, 31, 44].map((y, k) => bubble(10, y, 70, 11, 'wh st') + tile(13, y + 2.5, 6, 'c' + (k + 1)) + R(22, y + 4.7, 26, 1.8, 'i', .9) + T(76, y + 7.5, '₺' + [20, 30, 0][k], 5.2, 'i', 'heavy', 'end')).join(''),
    V6: D() + T(45, 72, 'DEV', 30, 'a ol', 'heavy'),
    V7: bg('wh') + T(45, 56, 'Her kelime', 11, 'i', 'heavy') + T(40, 72, 'ekranda', 11, 'i', 'heavy') + O(72, 68, 5, 'a') + T(45, 88, 'kurulur', 11, 'm2', 'heavy'),
    V8: bg('r') + R(0, 0, 90, 62, 'wh', 0) + T(10, 36, '“', 26, 'a', 'serif', 'start') + T(48, 32, 'insanların', 9, 'i', 'serif') + T(48, 44, 'söyledikleri', 9, 'i', 'serif') + F(45, 104),
    V9: photo(0, 0, 44.5, 79) + photo(45.5, 0, 44.5, 79) + photo(0, 80, 44.5, 80) + photo(45.5, 80, 44.5, 80),
    V10: bg('cr') + [[24, 'c1'], [52, 'c2'], [80, 'c3']].map(([y, c]) => R(12, y, 66, 22, 'wh', 3) + tile(17, y + 5, 12, c) + R(34, y + 7, 36, 2, 'i', 1) + R(34, y + 12, 26, 1.6, 'm', .8)).join(''),
    V11: D() + bubble(8, 18, 74, 11, 'wh') + [16, 34, 52, 70].map((x, k) => bubble(x - 6, 21, 14, 5, k === 1 ? 'a' : 'm')).join(''),
    V12: D() + O(45, 38, 26, '', 'fill="url(#skglow)"') + tile(36, 24, 18, 'c1') + R(28, 46, 34, 4, 'wh', 1) + P('M30 26 L38 20', 'sw', 'fill="none"'),
    V13: D() + O(45, 40, 16, 'ringbg', 'fill="none"') + P('M45 24 A16 16 0 1 1 29 40', 'ring', 'fill="none"') + T(45, 44.5, '42', 12, 'wh ol', 'heavy'),
    V14: D() + R(26, 20, 38, 38, 'wh', 6) + P('M26 31 L26 26 Q26 20 32 20 L58 20 Q64 20 64 26 L64 31 Z', 'x') + T(45, 28.5, 'YIL', 5, 'wh', 'sans') + T(45, 50, '2015', 13, 'i', 'heavy'),
    V15: D() + R(8, 18, 74, 15, 'wh', 4) + tile(11, 21.5, 8, 'g') + R(22, 22, 36, 2, 'i', 1) + R(22, 27, 50, 1.6, 'm', .8),
    V16: D() + R(22, 22, 20, 20, 'off', 6) + R(48, 22, 20, 20, 'off', 6) + P('M27 34 q5 -6 10 0 M29.5 37 q2.5 -3 5 0', 'sk', 'fill="none"') + P('M53 27 q0 9 9 10 l2 -3 l-3 -2 l-1.5 1 q-3 -1.5 -4 -4 l1 -1.5 l-2 -3 Z', 'm2') + X(22, 22, 20) + X(48, 22, 20),
    V17: D() + R(16, 18, 58, 40, 'wh', 6) + O(45, 30, 7, '', 'fill="none" stroke="url(#skig)" stroke-width="2"') + T(45, 46, 'Yorum yaz', 5, 'i', 'sans') + T(45, 55, 'ANAHTAR', 9, '', 'heavy').replace('class=""', 'fill="url(#skig)"'),
    V18: D() + polaroid(6, 18, 30, 34, -8) + polaroid(52, 22, 30, 34, 7) + star(44, 30, 8, 'a'),
    V19: bg('r') + F() + R(20, 104, 50, 52, 'd', 4) + O(27, 113, 3, 'm') + R(32, 111.5, 28, 2, 'wh', 1) + P('M62 111 c0 -2 3 -2 3 0 c0 -2 3 -2 3 0 c0 2 -3 4 -3 4 c0 0 -3 -2 -3 -4 Z', 'x') + O(45, 128, 6, 'm') + bubble(33, 138, 24, 7, 'ig2') + T(45, 142.8, 'Takip et', 4.2, 'wh', 'sans'),
    V20: D() + T(45, 24, '10 YZ ARACI', 8, 'wh ol', 'heavy') + T(45, 33, '01/10', 5.5, 'wh ol', 'sans') + R(14, 38, 62, 15, 'a', 3) + T(45, 49, 'BİRİNCİ', 8, 'i', 'heavy'),
    V21: bg('cr') + rot(4, 55, 90, R(32, 56, 46, 68, 'wh st', 2) + mini(34, 58, 42, 58)) + T(10, 34, 'ÖNCE', 7, 'i', 'hand', 'start') + arrow('M22 38 Q20 56 30 64', 'sk2'),
    V22: D() + R(12, 18, 66, 11, 'wh', 2) + T(45, 25.5, 'devamı için takip et', 5, 'i', 'hand'),
    V23: bg('cr') + T(8, 18, 'Yeni Video', 5.5, 'i', 'heavy', 'start') + [8, 37, 66].map(x => mini(x, 22, 26, 46)).join('') + T(8, 84, 'Ham Video', 5.5, 'i', 'heavy', 'start') + [8, 37, 66].map(x => mini(x, 88, 26, 46)).join(''),
    V24: bg('wh') + rot(-7, 42, 40, R(31, 24, 22, 29, 'wh st', 2) + lines(35, 29, 14, 4, 4.2)) + P('M55 51 L62 58', 'sx', 'style="stroke:#F2B01E;stroke-width:4"') + O(50, 45, 7, 'wh', 'style="stroke:#2D6FDC;stroke-width:2.6"') + T(50, 47.6, '?', 7, 'i', 'sans') + T(12, 74, 'ana fikir..', 5, 'i', 'sans', 'start') + P('M16 76.5 Q14 84 24 85', 'sk', 'fill="none"') + P('M15.4 76.5 Q12.5 95 24 96', 'sk', 'fill="none"') + T(26, 86.6, 'birinci not?', 4.4, 'i', 'sans', 'start') + T(26, 97.6, 'ikinci not?', 4.4, 'i', 'sans', 'start'),
    B1: bg('wh') + bubble(34, 30, 48, 12, 'a') + R(8, 50, 60, 30, 'off', 6) + lines(13, 57, 50, 5),
    B2: bg('wh') + [[24, 'c1', 52], [48, 'c2', 40], [72, 'c3', 56]].map(([y, c, w]) => O(13, y + 6, 5, c) + R(21, y, w, 13, 'off', 6) + R(25, y + 5, w - 10, 1.8, 'm', .9)).join('') + T(70, 120, '@bot', 7, 'c1t', 'heavy'),
    B3: bg('wh') + bubble(20, 14, 60, 10, 'off') + R(26, 18.5, 40, 1.6, 'lnk', .8) + R(10, 36, 70, 70, 'st0', 2) + Array.from({ length: 5 }, (_, k) => R(10, 50 + k * 11, 70, .5, 'm', 0)).join('') + R(12, 61, 66, 10, 'c1', 2) + R(10, 36, 70, 10, 'c2', 2),
    B4: bg('wh') + P('M10 22 L22 22 L25 25 L40 25 L40 40 L10 40 Z', 'a') + arrow('M44 32 L54 32') + R(10, 50, 70, 70, 'st0', 1) + Array.from({ length: 7 }, (_, k) => R(10, 60 + k * 10, 70, .5, 'm', 0)).join('') + R(34, 50, .5, 70, 'm', 0) + R(10.5, 90, 69, 9.5, 'gl', 0) + R(10.5, 100, 69, 9.5, 'gl', 0),
    B5: bg('r') + R(16, 8, 58, 144, 'd', 10) + R(19.5, 16, 51, 128, 'wh', 6) + bubble(40, 30, 27, 9, 'imb') + bubble(23, 44, 30, 9, 'off') + bubble(36, 58, 31, 9, 'imb') + bubble(23, 72, 24, 9, 'off'),
    B6: bg('b') + R(8, 126, 74, 16, 'glass', 5) + [12, 26, 54, 68].map((x, k) => tile(x, 129, 10, 'c' + (k % 3 + 1))).join('') + tile(40, 118, 10, 'a') + P('M48 128 L48 140 L51 137 L53.5 142 L55 141.4 L52.6 136.5 L56.5 136.5 Z', 'i'),
    B7: D() + O(72, 26, 7, 'c2') + O(77, 21, 2.2, 'x') + R(16, 38, 54, 13, 'wh', 6.5) + R(21, 43.5, 40, 1.8, 'm', .9),
    B8: D() + bubble(8, 26, 74, 18, 'd') + tile(12, 29, 12, 'c1') + R(28, 31, 26, 3, 'wh', 1) + T(28, 40, 'by', 4.5, 'm', 'sans', 'start') + tile(35, 36.5, 5, 'c2') + P('M64 26 L56 44', 'sw', 'fill="none"'),
    B9: bg('wh') + [12, 34, 56, 78].map((x, k) => O(x, 50, 9, 'c' + (k % 3 + 1)) + O(x, 47, 3.4, 'wh') + bubble(x - 9, 63, 18, 6, 'off')).join(''),
    B10: bg('wh') + P('M30 40 a8 8 0 0 1 14 -6 a10 10 0 0 1 18 4 a7 7 0 0 1 0 14 l-30 0 a6 6 0 0 1 -2 -12 Z', 'b') + [16, 39, 62].map(x => R(x, 84, 14, 14, 'st0', 2) + P(`M45 54 L${x + 7} 84`, 'sk', 'fill="none"')).join(''),
    B11: bg('d') + R(0, 0, 90, 20, 'k', 0) + R(0, 140, 90, 20, 'k', 0) + O(45, 80, 26, '', 'fill="url(#skglow)" opacity=".5"') + tile(36, 71, 18, 'c1') + P('M0 110 L90 64', 'sw', 'fill="none" opacity=".5"'),
    X1: bg('r') + E(45, 92, 40, 12, 'dash', 'fill="none"') + rot(-10, 68, 78, R(62, 70, 12, 20, 'd', 2)) + F(45, 98, 1, 'f o') + rot(8, 18, 100, R(12, 92, 12, 20, 'd', 2)) + rot(-6, 74, 106, R(68, 98, 12, 20, 'd', 2)),
    X2: bg('r') + Array.from({ length: 24 }, (_, k) => R(2 + (k % 4) * 22, 2 + Math.floor(k / 4) * 20, 20, 18, ['c1', 'c2', 'c3', 'off', 'a', 'sky'][(k * 5) % 6], 1)).join('') + F(45, 100, 1, 'f o'),
    X3: bg('offw') + R(0, 0, 12, 160, 'off', 0) + bubble(16, 58, 66, 11, 'wh st') + T(21, 65.5, 'öne çıkar', 5, 'i', 'sans', 'start') + R(50, 61, .8, 5, 'i', 0) + F(45, 102),
    X4: bg('d') + R(14, 40, 62, 112, 'r', 9) + F(45, 50, 1.05, 'f o', 152),
    X5: bg('r') + F(45, 112, 2.1) + vig() + P('M8 20 h10 M8 20 v10 M82 20 h-10 M82 20 v10 M8 140 h10 M8 140 v-10 M82 140 h-10 M82 140 v-10', 'sk', 'fill="none"'),
    X6: D() + R(58, 26, 40, 76, 'd', 6) + chk(63, 40, 'sg') + R(72, 38, 14, 1.8, 'wh', .9) + chk(63, 50, 'sg') + R(72, 48, 14, 1.8, 'wh', .9) + bubble(62, 86, 24, 8, 'a') + T(74, 91.4, 'Tamam', 4.2, 'i', 'sans') + P('M50 50 h-6 M50 58 h-9 M50 66 h-5', 'sk', 'fill="none"'),
    X7: D() + R(62, 56, 26, 30, 'd', 3) + [62, 71, 80].map(y => O(67, y, 2.6, 'g') + chk(65.3, y, 'sw') + R(72, y - 1, 12, 1.8, 'wh', .9)).join(''),
    X8: bg('r') + rot(-7, 21, 38, R(8, 30, 26, 18, 'cr', 1) + lines(11, 34, 20, 3)) + rot(6, 69, 34, R(56, 26, 26, 18, 'wh', 1) + T(69, 37, '“vay”', 6, 'i', 'serif')) + rot(-3, 45, 62, bubble(22, 58, 46, 8, 'wh st') + O(27, 62, 1.8, 'm')) + rot(5, 17, 74, R(6, 68, 22, 14, 'a', 1)) + F(45, 100, 1),
    X9: D() + O(60, 134, 26, 'k') + arrow('M20 70 L44 112', 'sk2') + arrow('M84 60 L68 104', 'sk2'),
    X10: bg('r') + P('M4 110 L22 98 L36 104 L52 84 L66 90 L86 30', 'glowl', 'fill="none"') + O(86, 30, 3, 'a') + T(84, 22, '10x', 9, 'a ol', 'heavy', 'end') + F(45, 100, 1, 'f o'),
    X11: bg('cr') + R(4, 20, 82, 104, 'wh st', 3) + O(9, 25, 1.3, 'x') + O(13, 25, 1.3, 'a') + O(17, 25, 1.3, 'g') + mini(8, 32, 40, 72) + T(52, 38, 'Çalışılıyor', 4.6, 'i', 'sans', 'start') + [46, 54, 62].map(y => chk(52, y, 'sg') + R(60, y - 1, 20, 1.6, 'm', .8)).join('') + R(8, 110, 74, 4, 'off', 2) + R(8, 110, 48, 4, 'a', 2),
    X12: bg('r') + R(18, 14, 54, 62, 'd', 4) + F(45, 42, .7, 'm', 76) + F(45, 114, .8),
    X13: bg('paper') + P('M0 30 L20 26 L34 34 L52 24 L70 32 L90 26 L90 90 L0 96 Z', 'cr') + P('M0 120 L30 112 L50 122 L90 110 L90 160 L0 160 Z', 'wh') + F(45, 100, 1, 'f oo') + [['K', 'x', 10], ['E', 'a', 21], ['S', 'c1', 32]].map(([l, c, x], k) => rot(k % 2 ? 8 : -8, x + 5, 15, R(x, 8, 10, 13, c, 0) + T(x + 5, 18.5, l, 10, 'wh', 'heavy'))).join('') + rot(-20, 74, 18, R(64, 14, 20, 6, 'tape', 0)),
    X14: bg('seat') + F() + P('M15 160 Q14 118 33 113 Q30 108 32 96 Q34 81 45 82 Q58 81 59 96 Q60 108 57 113 Q76 118 75 160', 'wob', 'fill="none"') + P('M72 74 c0 -3 4 -3 4 0 c0 -3 4 -3 4 0 c0 3 -4 5 -4 5 c0 0 -4 -2 -4 -5 Z', 'wobf') + star(18, 76, 5, 'wobf'),
    X15: bg('r') + P('M0 0 L35 60 M90 0 L55 60 M0 160 L35 100 M90 160 L55 100 M35 60 L55 60 L55 100 L35 100 Z', 'sk', 'fill="none" opacity=".5"') + F(),
    X16: bg('r') + T(45, 44, 'KAPAK', 24, 'i', 'serif') + lines(6, 56, 18, 3, 3.5, 'i') + lines(68, 56, 18, 3, 3.5, 'i') + F(45, 100, 1, 'f o') + T(45, 142, 'alt başlık', 8, 'wh', 'serif'),
    X17: bg('r') + O(20, 40, 14, 'c2') + O(70, 60, 16, 'c3') + T(45, 64, 'CAM', 28, 'glass', 'heavy') + F(45, 100, 1, 'f o'),
    X18: bg('cr') + R(12, 18, 66, 116, 'wh st', 3) + T(45, 30, 'Sonrası', 6, 'i', 'sans') + rot(-4, 45, 72, R(22, 42, 46, 58, 'cr', 4) + O(45, 66, 11, 'c2') + O(41, 62, 4, 'wh', 'opacity=".6"') + T(45, 92, 'Altyazı', 7, 'i', 'serif')),
    X19: bg('d') + R(10, 30, 70, 48, 'mon', 3) + R(13, 33, 64, 42, 'd', 1) + P('M22 64 L34 46 L44 58 L54 44 L68 64', 'wl', 'fill="none"') + R(40, 78, 10, 10, 'mon', 0) + R(14, 96, 62, 8, 'kb', 2) + T(45, 132, 'Sade başlık', 10, 'wh', 'serif'),
    X20: R(0, 0, 90, 80, 'd', 0) + R(0, 80, 90, 80, 'wh', 0) + T(30, 20, 'ama', 4.5, 'wh', 'sans', 'start') + T(45, 31, 'gözden', 10, 'wh', 'serif') + E(45, 52, 15, 8, 'wh') + O(45, 52, 5, 'k') + T(45, 120, '?', 30, 'm2', 'heavy') + T(45, 142, 'ne istediğini', 8, 'i', 'serif'),
    M1: bg('r') + F(45, 98, 1.3) + P('M10 24 h10 M10 24 v10 M80 24 h-10 M80 24 v10 M10 150 h10 M10 150 v-10 M80 150 h-10 M80 150 v-10', 'sk', 'fill="none"') + bubble(64, 10, 18, 8, 'd') + T(73, 15.6, '%120', 4.4, 'wh', 'sans'),
    M2: bg('r') + Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return P(`M${45 + Math.cos(a) * 28} ${80 + Math.sin(a) * 28} L${45 + Math.cos(a) * 60} ${80 + Math.sin(a) * 60}`, 'sm', 'fill="none"'); }).join('') + E(78, 30, 24, 30, '', 'fill="url(#skwarm)"') + F(),
    M3: D() + [8, 36, 64].map((x, k) => R(x, 20, 18, 26, 'wh st', 2) + tile(x + 4, 25, 10, 'c' + (k + 1)) + T(x + 9, 54, ['0 sn', '2,5 sn', '5 sn'][k], 4.5, 'i', 'sans')).join(''),
    M4: D() + P('M16 30 h6 M16 30 v6 M74 30 h-6 M74 30 v6', 'sm', 'fill="none"') + T(45, 26, 'nefes', 7, 'm2', 'serif'),
    M5: R(0, 0, 90, 80, 'r', 0) + F(45, 50, .55, 'f', 80) + R(0, 80, 90, 80, 'r', 0) + F(45, 126, 1.5, 'f', 160) + R(0, 79.5, 90, 1, 'wh', 0) + bubble(4, 4, 18, 7, 'd') + T(13, 8.8, 'geniş', 4.2, 'wh', 'sans') + bubble(4, 84, 18, 7, 'd') + T(13, 88.8, 'yakın', 4.2, 'wh', 'sans'),
    M6: D() + O(45, 96, 20, 'sk2', 'fill="none"') + P('M45 70 v6 M45 116 v6 M19 96 h6 M65 96 h6', 'sk2', 'fill="none"'),
    M7: D() + R(8, 20, 34, 26, 'wh st', 2) + O(25, 33, 50, 'a', 'opacity=".35"') + O(25, 33, 30, 'a'),
    M8: D() + R(0, 0, 90, 160, 'x', 0, 'opacity=".35"') + R(28, 0, 62, 160, 'y', 0, 'opacity=".6"') + R(55, 0, 35, 160, 'wh', 0, 'opacity=".35"'),
    S1: D() + R(20, 22, 50, 22, 'wh st', 3) + burst(22, 22) + burst(68, 22) + tile(10, 54, 10, 'c1') + burst(15, 54) + tile(70, 54, 10, 'c2') + burst(75, 54),
    S2: D() + R(20, 22, 50, 22, 'wh st', 3) + burst(45, 22),
    S3: D() + P('M10 134 q4 -6 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0', 'sw', 'fill="none" opacity=".8"') + T(18, 40, '♪', 14, 'm2', 'sans') + T(70, 30, '♫', 14, 'm2', 'sans'),
    G1: D() + R(0, 0, 90, 160, 'warm', 0) + vig(),
    G2: bg('wh') + F(45, 100, 1, 'fl') + R(10, 22, 70, 26, 'pan', 3) + R(10, 22, 3, 26, 'a', 1) + lines(17, 28, 56, 4),
    G3: bg('b') + star(14, 26, 7, 'a') + O(76, 40, 5, 'pk') + star(70, 76, 5, 'wh') + F(45, 100, 1, 'f o'),
    G4: bg('ios') + F() + R(10, 20, 70, 30, 'wh', 8, 'filter="url(#sksh)"') + tile(16, 26, 10, 'c1') + R(30, 28, 40, 2, 'i', 1) + R(30, 33, 30, 1.6, 'm', .8),
    G5: D() + R(0, 0, 90, 160, 'sepia', 0) + T(45, 30, 'yumuşak krem satır', 6, 'cr', 'sans') + T(45, 46, 'vurgu satırı', 12, 'a', 'serif') + star(16, 40, 3, 'wh') + star(76, 24, 2.4, 'wh') + star(72, 52, 2, 'wh'),
    G6: bg('dark') + F(45, 96, 1, 'flit') + R(0, 0, 90, 160, 'teal', 0) + vig(),
    G7: bg('y') + R(14, 44, 62, 92, 'wh', 2) + mini(17, 47, 56, 86) + T(45, 26, 'beyaz yazı', 10, 'wh ol', 'heavy'),
    // --- 1.3.0: Havana içerik referanslarından gelen stiller ---
    H11: D() + T(45, 32, 'Fiyat soran', 4.6, 'i', 'sans') + T(45, 50, 'müşteriye', 11.5, 'wh ol', 'caps') + T(45, 62, 'ne yazmalısın?', 7.5, 'i', 'serif'),
    H12: D() + T(36, 24, 'Bütçe', 8, 'wh ol', 'heavy') + T(62, 24, 'nasıl', 8.5, 'wh ol', 'serif') + R(17, 29, 56, 11, 'x', 1) + T(45, 37.2, 'hesaplanır?', 7, 'wh', 'heavy'),
    H13: D() + [24, 45, 66].map((x, k) => O(x, 26, 10, 'dash', 'fill="none"') + O(x, 26, 8, 'd') + T(x, 29.6, k + 1, 10, 'wh', 'heavy')).join(''),
    L10: SPL(R(6, 8, 52, 30, 'd st', 2) + T(12, 25, '₺3.000', 7, 'wh', 'heavy', 'start') + P('M10 34 C24 34 36 30 52 18', 'glowl', 'fill="none"') + mini(62, 8, 22, 38) + bubble(60, 50, 26, 7, 'wh') + T(73, 54.6, 'yakın plan', 3.6, 'i', 'sans') + P('M58 22 h3', 'sw', 'fill="none"')),
    L11: bg('cr') + T(45, 31, '1', 22, 'x', 'caps') + P('M6 34 H84', 'dash', 'fill="none"') + T(45, 46, 'Fiyatı pahalı buluyorlar.', 4.6, 'i', 'sans') + R(14, 56, 62, 46, 'm', 1.5) + T(45, 80, 'fotoğraf', 4.2, 'i', 'sans'),
    P5: SPL([8, 23, 38].map((y, k) => R(10, y, 72, 12, 'd st', 1.5) + O(17, y + 6, 3.6, 'm2') + R(23, y + 3.8, 20, 2, 'wh', 1) + R(23, y + 7.4, 12, 1.4, 'm2', .7) + T(78, y + 8, ['12.400', '8.100', '3.200'][k], 5.2, 'wh', 'heavy', 'end')).join('') + P('M6 14 V44 M6 14 H9 M6 29 H9 M6 44 H9', '', 'fill="none" stroke="#E5484D" stroke-width=".8"')),
    P9: D() + [116, 127, 138].map(y => R(9, y, 72, 9, 'wh', 1.6) + R(13, y + 3.5, 36, 2, 'i', 1) + R(62, y + 2.2, 15, 4.6, 'g', 2.3, 'opacity=".35"')).join(''),
    P10: SPL(R(10, 8, 70, 62, 'd st', 2) + T(16, 18, 'Dönüşüm', 3.6, 'm2', 'sans', 'start') + T(16, 34, '10x', 15, 'wh', 'heavy', 'start') + P('M14 64 C40 62 56 54 74 38', '', 'fill="none" stroke="#34C759" stroke-width="1.6"') + O(74, 38, 2.2, 'g')),
    P11: bg('k') + [6, 22, 38, 54, 70, 86, 102, 118, 134].map((y, k) => `<g opacity="${k < 2 || k > 6 ? .35 : 1}">` + R(10, y, 70, 13, 'd st', 1.5) + O(18, y + 6.5, 4, 'm2') + R(25, y + 4, 26, 2.2, 'wh', 1) + R(25, y + 8, 18, 1.5, 'm2', .7) + '</g>').join('') + P('M85 30 V90 M87 50 V120', 'sm', 'fill="none"'),
    V25: D() + T(10, 134, '1', 22, 'a ol', 'heavy', 'start') + `<g transform="skewX(-10)">${T(52, 130, 'BAŞVURU', 9.5, 'wh ol', 'heavy', 'start')}</g>`,
    V26: SPL([8, 26, 44].map((y, k) => `<g opacity="${k === 1 ? 1 : .4}">` + R(10, y, 70, 14, 'd', 2) + R(10, y, 3.5, 14, ['c1', 'c2', 'c3'][k], 1) + R(18, y + 5.5, 30, 3, k === 1 ? 'wh' : 'm2', 1) + '</g>').join('') + R(9, 25, 72, 16, '', 2, 'fill="none" stroke="#fff" stroke-width=".8"')),
    V28: D() + [8, 23, 38, 53, 68].map((x, k) => `<g opacity="${k < 3 ? 1 : .3}">` + R(x - 1, 13, 15, 15, 'dash', 2, 'fill="none"') + R(x, 14, 13, 13, 'd', 2) + O(x + 6.5, 20.5, 3, 'a') + '</g>').join('') + T(45, 130, 'İTİRAZ', 10, 'wh ol', 'serif'),
    V29: SPL(Array.from({ length: 20 }, (_, n) => { const x = 21 + (n % 5) * 12, y = 12 + Math.floor(n / 5) * 12; return O(x, y, 2.2, n === 12 ? 'wh' : 'm2') + E(x, y + 4.6, 3.4, 2, n === 12 ? 'wh' : 'm2'); }).join('') + O(45, 38, 6, '', 'fill="none" stroke="#E5484D" stroke-width=".7" stroke-dasharray="1.4 1"') + P('M45 44 V60', '', 'fill="none" stroke="#E5484D" stroke-width=".6" stroke-dasharray="1.4 1"') + R(20, 60, 50, 8, 'x', 1) + T(45, 65.4, 'Satın almasını istediğin kişi', 3.4, 'wh', 'sans')),
    V30: SPL(T(45, 13, '100 kişi', 6.5, 'wh', 'heavy') + Array.from({ length: 50 }, (_, n) => { const x = 13 + (n % 10) * 7.1, y = 22 + Math.floor(n / 10) * 9, g = [7, 18, 23, 36, 44].includes(n) ? 'g' : 'm2'; return O(x, y, 1.4, g) + E(x, y + 3, 2.2, 1.3, g); }).join('') + R(22, 69, 46, 7, 'x', 1) + T(45, 73.8, '5 kişi satın alıyor', 3.8, 'wh', 'sans')),
    V31: SPL([10, 26, 42].map((y, k) => `<g opacity="${k === 1 ? 1 : .45}">` + R(8, y, 74, 12, 'd st', 1.5) + O(14, y + 6, 1.8, k === 1 ? 'wh' : 'm2') + R(19, y + 5, 30, 2, 'wh', 1) + R(66, y + 3.5, 11, 5, k === 1 ? 'lnk' : 'm2', 2.5) + O(k === 1 ? 74.5 : 68.5, y + 6, 2, 'wh') + '</g>').join('')),
    V32: D() + [18, 39, 60].map(x => { const y = 116; return P(`M${x} ${y + 4} V${y} H${x + 4} M${x + 9} ${y} H${x + 13} V${y + 4} M${x + 13} ${y + 9} V${y + 13} H${x + 9} M${x + 4} ${y + 13} H${x} V${y + 9}`, '', 'fill="none" stroke="#FAE67A" stroke-width=".9"') + star(x + 6.5, y + 6.5, 3.6, 'a'); }).join(''),
    V33: SPL([10, 30, 52].map((y, k) => `<g opacity="${k === 2 ? .35 : 1}">` + R(26, y, 8, 8, k === 1 ? 'x' : 'wh', 1.5) + R(38, y + 3, 24, 2, 'wh', 1) + '</g>').join('') + P('M30 18 V30', 'sw', 'fill="none"') + P('M30 38 V44', '', 'fill="none" stroke="#E5484D" stroke-width="1.2"') + rot(18, 30, 46, P('M30 47 V52', 'sm', 'fill="none"'))),
    V34: SPL(R(10, 12, 70, 30, 'wh', 2) + R(15, 17, 20, 2, 'm2', 1) + T(45, 33, '“hedef kitle”', 8.5, 'i', 'serif') + R(10, 48, 70, 26, 'wh', 2, 'opacity=".45"')),
    V35: SPL(R(8, 8, 66, 66, 'wh', 1.5) + lines(13, 15, 56, 11, 5.4) + R(12, 30, 48, 3.4, 'x', .8, 'opacity=".5"') + R(12, 46, 38, 3.4, 'a', .8, 'opacity=".8"') + P('M60 31.7 H72 M50 47.7 H72', 'dash', 'fill="none"') + R(72, 28, 16, 7, 'x', 1) + T(80, 32.8, 'Pahalı', 3.2, 'wh', 'sans') + R(72, 44, 16, 7, 'a', 1) + T(80, 48.8, 'Eksik', 3.2, 'i', 'sans')),
    V36: SPL(T(45, 12, 'Ne hissediyor?', 6, 'wh', 'serif') + [7, 34, 61].map(x => R(x, 20, 22, 34, 'm', 1.5) + R(x + 4, 58, 14, 2, 'wh', 1)).join('') + R(61, 20, 22, 34, '', 1.5, 'fill="none" stroke="#E5484D" stroke-width="1.3"')),
    V37: SPL(R(6, 18, 32, 46, 'm2', 1.5) + P('M6 64 L18 46 L28 56 L38 44 V64 Z', 'm', 'opacity=".6"') + T(22, 70, 'Bugün', 4, 'wh', 'sans') + P('M41 41 H48', 'sw', 'fill="none"') + R(51, 10, 33, 58, 'd', 1.5, 'stroke="#34C759" stroke-width="1"') + photo(53, 12, 29, 48) + T(67.5, 66, 'Hedef', 4.2, 'g', 'sans')),
    V38: SPL(T(45, 14, 'Yanlış teşhis döngüsü', 4.8, 'wh', 'serif') + P('M24 42 C24 30 38 30 45 42 C52 54 66 54 66 42 C66 30 52 30 45 42 C38 54 24 54 24 42 Z', 'glowl', 'fill="none"') + O(34, 33.5, 1.6, 'wh')),
    V39: SPL(R(10, 14, 70, 34, 'wh', 1.5) + [20, 27, 34, 41].map(y => R(15, y, 34, 2, 'm', 1) + R(64, y, 10, 2, 'i', 1)).join('') + O(69, 42, 8, 'x', 'opacity=".3"') + O(69, 42, 8, '', 'fill="none" stroke="#E5484D" stroke-width=".8"')),
    V40: D() + T(45, 40, '1.250', 14, 'a ol', 'heavy') + R(24, 110, 42, 30, 'dash', 2, 'fill="none"') + R(26, 112, 38, 26, 'd', 2) + R(30, 116, 13, 18, 'a', 1.5) + T(55, 124, 'ürün', 3.6, 'm2', 'sans') + T(55, 131, '₺990', 5, 'wh', 'heavy'),
    V41: D() + bubble(8, 118, 74, 12, 'wh') + O(15, 124, 3.6, 'm') + T(22, 125.8, 'PROFİL', 5, 'i', 'heavy', 'start') + O(75, 124, 4, 'c1') + P('M73.5 124 h3 M75.5 122.5 l1.5 1.5 l-1.5 1.5', 'sw', 'fill="none"'),
    V42: SPL(T(45, 12, 'Yorumlara “profil” yaz', 5, 'wh', 'heavy') + R(20, 15.5, 50, 7, 'x', 1) + T(45, 20.4, 'kontrol listesini al', 3.8, 'wh', 'sans') + [[16, 28], [39, 28], [62, 28], [16, 52], [39, 52], [62, 52]].map(([x, y]) => R(x, y, 13, 18, 'wh', .8) + lines(x + 2.5, y + 4, 8, 4, 3)).join('')),
    X22: SPL(T(45, 10, '01 Başlangıç', 4.6, 'wh', 'serif') + P('M45 16 L45 42 L28 42 Z', 'a') + P('M45 16 L62 42 L45 42 Z', 'm') + P('M28 42 L45 42 L45 68 Z', 'm2') + P('M45 42 L62 42 L45 68 Z', 'm', 'opacity=".55"')),
    X23: bg('r') + [34, 46, 58].map(y => rot(-8, 45, y + 5, R(27, y, 36, 10, 'glass', 1.5))).join('') + P('M58 70 q10 6 8 18', 'wl', 'fill="none"') + F(45, 100, 1, 'f o'),
    X24: R(0, 0, 90, 160, '', 0, 'fill="#6E0019"') + T(45, 34, 'yurt dışında', 9, 'cr', 'caps') + P('M17.4 60.5h0M18.6 60.5h0M22.1 60.5h0M31.6 60.5h0M32.8 60.5h0M34.0 60.5h0M35.2 60.5h0M36.3 60.5h0M37.5 60.5h0M38.7 60.5h0M39.9 60.5h0M58.8 60.5h0M60.0 60.5h0M67.1 60.5h0M68.3 60.5h0M69.5 60.5h0M70.7 60.5h0M76.6 60.5h0M9.1 61.6h0M10.3 61.6h0M18.6 61.6h0M19.8 61.6h0M20.9 61.6h0M23.3 61.6h0M25.7 61.6h0M26.9 61.6h0M28.1 61.6h0M32.8 61.6h0M34.0 61.6h0M35.2 61.6h0M36.3 61.6h0M37.5 61.6h0M38.7 61.6h0M39.9 61.6h0M50.6 61.6h0M51.7 61.6h0M57.7 61.6h0M61.2 61.6h0M62.4 61.6h0M63.6 61.6h0M64.8 61.6h0M66.0 61.6h0M67.1 61.6h0M68.3 61.6h0M69.5 61.6h0M70.7 61.6h0M71.9 61.6h0M73.1 61.6h0M74.2 61.6h0M75.4 61.6h0M76.6 61.6h0M77.8 61.6h0M79.0 61.6h0M80.2 61.6h0M7.9 62.8h0M9.1 62.8h0M10.3 62.8h0M11.5 62.8h0M12.7 62.8h0M13.8 62.8h0M15.0 62.8h0M16.2 62.8h0M17.4 62.8h0M18.6 62.8h0M19.8 62.8h0M20.9 62.8h0M22.1 62.8h0M23.3 62.8h0M24.5 62.8h0M29.2 62.8h0M30.4 62.8h0M34.0 62.8h0M35.2 62.8h0M39.9 62.8h0M41.1 62.8h0M48.2 62.8h0M49.4 62.8h0M51.7 62.8h0M52.9 62.8h0M55.3 62.8h0M56.5 62.8h0M57.7 62.8h0M58.8 62.8h0M60.0 62.8h0M61.2 62.8h0M62.4 62.8h0M63.6 62.8h0M64.8 62.8h0M66.0 62.8h0M67.1 62.8h0M68.3 62.8h0M69.5 62.8h0M70.7 62.8h0M71.9 62.8h0M73.1 62.8h0M74.2 62.8h0M75.4 62.8h0M76.6 62.8h0M77.8 62.8h0M79.0 62.8h0M80.2 62.8h0M81.4 62.8h0M82.5 62.8h0M83.7 62.8h0M84.9 62.8h0M7.9 64.0h0M9.1 64.0h0M10.3 64.0h0M12.7 64.0h0M13.8 64.0h0M15.0 64.0h0M16.2 64.0h0M17.4 64.0h0M18.6 64.0h0M19.8 64.0h0M20.9 64.0h0M22.1 64.0h0M23.3 64.0h0M28.1 64.0h0M47.0 64.0h0M48.2 64.0h0M50.6 64.0h0M51.7 64.0h0M52.9 64.0h0M54.1 64.0h0M55.3 64.0h0M56.5 64.0h0M57.7 64.0h0M58.8 64.0h0M60.0 64.0h0M61.2 64.0h0M62.4 64.0h0M63.6 64.0h0M64.8 64.0h0M66.0 64.0h0M67.1 64.0h0M68.3 64.0h0M69.5 64.0h0M70.7 64.0h0M71.9 64.0h0M73.1 64.0h0M74.2 64.0h0M75.4 64.0h0M76.6 64.0h0M77.8 64.0h0M79.0 64.0h0M80.2 64.0h0M82.5 64.0h0M83.7 64.0h0M7.9 65.2h0M16.2 65.2h0M17.4 65.2h0M18.6 65.2h0M19.8 65.2h0M20.9 65.2h0M22.1 65.2h0M23.3 65.2h0M24.5 65.2h0M25.7 65.2h0M28.1 65.2h0M29.2 65.2h0M30.4 65.2h0M44.6 65.2h0M47.0 65.2h0M50.6 65.2h0M51.7 65.2h0M52.9 65.2h0M54.1 65.2h0M55.3 65.2h0M56.5 65.2h0M57.7 65.2h0M58.8 65.2h0M60.0 65.2h0M61.2 65.2h0M62.4 65.2h0M63.6 65.2h0M64.8 65.2h0M66.0 65.2h0M67.1 65.2h0M68.3 65.2h0M69.5 65.2h0M70.7 65.2h0M71.9 65.2h0M73.1 65.2h0M74.2 65.2h0M75.4 65.2h0M81.4 65.2h0M16.2 66.4h0M17.4 66.4h0M18.6 66.4h0M19.8 66.4h0M20.9 66.4h0M22.1 66.4h0M23.3 66.4h0M24.5 66.4h0M25.7 66.4h0M26.9 66.4h0M28.1 66.4h0M29.2 66.4h0M45.8 66.4h0M47.0 66.4h0M48.2 66.4h0M49.4 66.4h0M50.6 66.4h0M51.7 66.4h0M52.9 66.4h0M54.1 66.4h0M55.3 66.4h0M56.5 66.4h0M57.7 66.4h0M58.8 66.4h0M60.0 66.4h0M61.2 66.4h0M62.4 66.4h0M63.6 66.4h0M64.8 66.4h0M66.0 66.4h0M67.1 66.4h0M68.3 66.4h0M69.5 66.4h0M70.7 66.4h0M71.9 66.4h0M73.1 66.4h0M74.2 66.4h0M75.4 66.4h0M76.6 66.4h0M77.8 66.4h0M17.4 67.6h0M18.6 67.6h0M19.8 67.6h0M20.9 67.6h0M22.1 67.6h0M23.3 67.6h0M24.5 67.6h0M25.7 67.6h0M26.9 67.6h0M28.1 67.6h0M29.2 67.6h0M30.4 67.6h0M45.8 67.6h0M47.0 67.6h0M49.4 67.6h0M50.6 67.6h0M52.9 67.6h0M54.1 67.6h0M55.3 67.6h0M57.7 67.6h0M58.8 67.6h0M60.0 67.6h0M61.2 67.6h0M62.4 67.6h0M63.6 67.6h0M64.8 67.6h0M66.0 67.6h0M67.1 67.6h0M68.3 67.6h0M69.5 67.6h0M70.7 67.6h0M71.9 67.6h0M73.1 67.6h0M74.2 67.6h0M75.4 67.6h0M17.4 68.7h0M18.6 68.7h0M19.8 68.7h0M20.9 68.7h0M22.1 68.7h0M23.3 68.7h0M24.5 68.7h0M25.7 68.7h0M26.9 68.7h0M28.1 68.7h0M43.5 68.7h0M44.6 68.7h0M47.0 68.7h0M51.7 68.7h0M52.9 68.7h0M54.1 68.7h0M55.3 68.7h0M57.7 68.7h0M58.8 68.7h0M60.0 68.7h0M61.2 68.7h0M62.4 68.7h0M63.6 68.7h0M64.8 68.7h0M66.0 68.7h0M67.1 68.7h0M68.3 68.7h0M69.5 68.7h0M70.7 68.7h0M71.9 68.7h0M18.6 69.9h0M19.8 69.9h0M20.9 69.9h0M22.1 69.9h0M23.3 69.9h0M24.5 69.9h0M25.7 69.9h0M26.9 69.9h0M44.6 69.9h0M45.8 69.9h0M47.0 69.9h0M54.1 69.9h0M55.3 69.9h0M56.5 69.9h0M57.7 69.9h0M58.8 69.9h0M60.0 69.9h0M61.2 69.9h0M62.4 69.9h0M63.6 69.9h0M64.8 69.9h0M66.0 69.9h0M67.1 69.9h0M68.3 69.9h0M69.5 69.9h0M70.7 69.9h0M71.9 69.9h0M19.8 71.1h0M20.9 71.1h0M22.1 71.1h0M23.3 71.1h0M24.5 71.1h0M43.5 71.1h0M44.6 71.1h0M45.8 71.1h0M47.0 71.1h0M48.2 71.1h0M49.4 71.1h0M50.6 71.1h0M51.7 71.1h0M54.1 71.1h0M55.3 71.1h0M57.7 71.1h0M58.8 71.1h0M60.0 71.1h0M61.2 71.1h0M62.4 71.1h0M63.6 71.1h0M64.8 71.1h0M66.0 71.1h0M67.1 71.1h0M68.3 71.1h0M69.5 71.1h0M70.7 71.1h0M71.9 71.1h0M19.8 72.3h0M20.9 72.3h0M22.1 72.3h0M42.3 72.3h0M43.5 72.3h0M44.6 72.3h0M45.8 72.3h0M47.0 72.3h0M48.2 72.3h0M49.4 72.3h0M50.6 72.3h0M51.7 72.3h0M52.9 72.3h0M54.1 72.3h0M55.3 72.3h0M56.5 72.3h0M57.7 72.3h0M61.2 72.3h0M62.4 72.3h0M63.6 72.3h0M64.8 72.3h0M66.0 72.3h0M67.1 72.3h0M68.3 72.3h0M69.5 72.3h0M70.7 72.3h0M22.1 73.5h0M24.5 73.5h0M29.2 73.5h0M42.3 73.5h0M43.5 73.5h0M44.6 73.5h0M45.8 73.5h0M47.0 73.5h0M48.2 73.5h0M49.4 73.5h0M50.6 73.5h0M51.7 73.5h0M52.9 73.5h0M55.3 73.5h0M56.5 73.5h0M57.7 73.5h0M62.4 73.5h0M63.6 73.5h0M67.1 73.5h0M68.3 73.5h0M25.7 74.7h0M42.3 74.7h0M43.5 74.7h0M44.6 74.7h0M45.8 74.7h0M47.0 74.7h0M48.2 74.7h0M49.4 74.7h0M50.6 74.7h0M51.7 74.7h0M52.9 74.7h0M54.1 74.7h0M55.3 74.7h0M62.4 74.7h0M68.3 74.7h0M69.5 74.7h0M73.1 74.7h0M28.1 75.9h0M29.2 75.9h0M30.4 75.9h0M42.3 75.9h0M43.5 75.9h0M44.6 75.9h0M45.8 75.9h0M47.0 75.9h0M48.2 75.9h0M49.4 75.9h0M50.6 75.9h0M51.7 75.9h0M52.9 75.9h0M54.1 75.9h0M55.3 75.9h0M73.1 75.9h0M28.1 77.0h0M29.2 77.0h0M30.4 77.0h0M31.6 77.0h0M32.8 77.0h0M48.2 77.0h0M49.4 77.0h0M50.6 77.0h0M51.7 77.0h0M52.9 77.0h0M54.1 77.0h0M55.3 77.0h0M68.3 77.0h0M26.9 78.2h0M28.1 78.2h0M29.2 78.2h0M30.4 78.2h0M31.6 78.2h0M32.8 78.2h0M34.0 78.2h0M48.2 78.2h0M49.4 78.2h0M50.6 78.2h0M51.7 78.2h0M52.9 78.2h0M54.1 78.2h0M68.3 78.2h0M70.7 78.2h0M75.4 78.2h0M76.6 78.2h0M26.9 79.4h0M28.1 79.4h0M29.2 79.4h0M30.4 79.4h0M31.6 79.4h0M32.8 79.4h0M34.0 79.4h0M35.2 79.4h0M36.3 79.4h0M48.2 79.4h0M49.4 79.4h0M50.6 79.4h0M51.7 79.4h0M52.9 79.4h0M69.5 79.4h0M76.6 79.4h0M77.8 79.4h0M28.1 80.6h0M29.2 80.6h0M30.4 80.6h0M31.6 80.6h0M32.8 80.6h0M34.0 80.6h0M35.2 80.6h0M36.3 80.6h0M48.2 80.6h0M49.4 80.6h0M50.6 80.6h0M51.7 80.6h0M52.9 80.6h0M54.1 80.6h0M75.4 80.6h0M29.2 81.8h0M30.4 81.8h0M31.6 81.8h0M32.8 81.8h0M34.0 81.8h0M35.2 81.8h0M48.2 81.8h0M49.4 81.8h0M50.6 81.8h0M51.7 81.8h0M52.9 81.8h0M55.3 81.8h0M73.1 81.8h0M74.2 81.8h0M75.4 81.8h0M76.6 81.8h0M77.8 81.8h0M29.2 83.0h0M30.4 83.0h0M31.6 83.0h0M32.8 83.0h0M34.0 83.0h0M35.2 83.0h0M49.4 83.0h0M50.6 83.0h0M51.7 83.0h0M52.9 83.0h0M55.3 83.0h0M71.9 83.0h0M73.1 83.0h0M74.2 83.0h0M75.4 83.0h0M76.6 83.0h0M77.8 83.0h0M79.0 83.0h0M29.2 84.1h0M30.4 84.1h0M31.6 84.1h0M32.8 84.1h0M49.4 84.1h0M50.6 84.1h0M51.7 84.1h0M71.9 84.1h0M73.1 84.1h0M74.2 84.1h0M75.4 84.1h0M76.6 84.1h0M77.8 84.1h0M79.0 84.1h0M29.2 85.3h0M30.4 85.3h0M31.6 85.3h0M32.8 85.3h0M49.4 85.3h0M50.6 85.3h0M71.9 85.3h0M73.1 85.3h0M76.6 85.3h0M77.8 85.3h0M79.0 85.3h0M29.2 86.5h0M30.4 86.5h0M31.6 86.5h0M77.8 86.5h0M84.9 86.5h0M29.2 87.7h0M83.7 87.7h0M28.1 88.9h0M29.2 88.9h0M29.2 90.1h0', '', 'fill="none" stroke="#F4E9D2" stroke-width=".75" stroke-linecap="round" opacity=".5"') + P('M51.6 68.4 L45 66 M51.6 68.4 L28.1 68.5 M51.6 68.4 L57.5 72.1 M51.6 68.4 L79.4 85.5', '', 'fill="none" stroke="#F4E9D2" stroke-width=".4" stroke-dasharray="1.2 1"') + [[45, 66], [28.1, 68.5], [57.5, 72.1], [79.4, 85.5]].map(([x, y]) => O(x, y, 1.3, 'wh')).join('') + O(51.6, 68.4, 1.6, 'a'),
    M9: D() + Array.from({ length: 22 }, (_, k) => R(0, 6 + k * 7, 90, .6, 'wh', 0, 'opacity=".3"')).join('') + R(-6, 58, 90, 9, 'm2', 0, 'opacity=".55"') + R(10, 70, 90, 4, 'b', 0, 'opacity=".5"') + R(12, 116, 66, 12, 'd', 1.5, 'opacity=".9"') + R(18, 121, 30, 2, 'wh', 1),
    M10: D() + R(46, 20, 40, 26, 'wh', 2, 'opacity=".25"') + R(32, 20, 40, 26, 'wh', 2, 'opacity=".5"') + R(14, 20, 40, 26, 'wh st', 2) + R(19, 26, 24, 2.4, 'i', 1) + R(19, 32, 16, 4, 'i', 1) + P('M64 26 H86 M70 33 H88 M64 40 H84', 'sw', 'fill="none" opacity=".7"'),
    G8: R(0, 0, 90, 160, '', 0, 'fill="#6E0019"') + T(45, 28, 'Başlık', 12, 'cr', 'caps') + T(45, 40, 'italik serif satır', 6.5, 'cr', 'serif') + R(14, 50, 62, 96, '', 2, 'fill="#F4E9D2"') + mini(17, 53, 56, 90),
    G9: bg('k') + P(Array.from({ length: 150 }, (_, n) => `M${3 + (n % 15) * 6} ${3 + Math.floor(n / 15) * 8}h0`).join(''), '', 'fill="none" stroke="#3A3632" stroke-width=".7" stroke-linecap="round"') + T(45, 36, 'tek vurgu', 9, 'wh', 'heavy') + R(22, 42, 46, 8, 'x', 1, 'style="filter:drop-shadow(0 0 3px #E5484D)"') + T(45, 47.6, 'kırmızı', 4.6, 'wh', 'sans') + R(0, 86, 90, 74, 'r', 0) + F(45, 116, .7, 'f', 160),
  };

  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <clipPath id="skclip"><rect width="90" height="160" rx="7"/></clipPath>
    <radialGradient id="skvig"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
    <radialGradient id="skglow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="skwarm"><stop offset="0" stop-color="#FFB25B" stop-opacity=".7"/><stop offset="1" stop-color="#FFB25B" stop-opacity="0"/></radialGradient>
    <linearGradient id="skig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#F9A23A"/><stop offset=".5" stop-color="#E1306C"/><stop offset="1" stop-color="#8A3AB9"/></linearGradient>
    <filter id="sksh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="1.5" stdDeviation="2" flood-opacity=".15"/></filter>
    <marker id="skah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#2A2622"/></marker>
    <filter id="skblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.2"/><feColorMatrix type="matrix" values=".96 0 0 0 0 0 .96 0 0 0 0 0 .96 0 0 0 0 0 1 0"/></filter>
    <linearGradient id="skfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
    <mask id="skfeather" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#skfg)"/></mask>
    <filter id="skout" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.2" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="skout2" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs></svg>`;

  const RR_RE = /<!--RR (\S+) (\S+) (\S+) (\S+) (\S+)-->/g;
  const F_RE = /<!--F (\S+) (\S+) (\S+) (\S+) (\S+)-->/g;
  let uid = 0;
  const n2 = v => Math.round(v * 100) / 100;
  const img = (src, x, y, w, h, extra = '') =>
    `<image href="${src}" x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" preserveAspectRatio="none"${extra}/>`;

  // Turns the slot comments of one sketch into SVG: either the original grey drawing or the owner's photo.
  function resolve(src) {
    const p = window.PHOTO;
    const figs = [];
    src.replace(F_RE, (m, x, y, s, c, b) => { figs.push({ x: +x, y: +y, s: +s, c: c.replace(/_/g, ' '), b: +b }); return m; });
    if (!p || !p.on || !p.src) {
      let i = 0;
      return src.replace(RR_RE, (m, x, y, w, h, rx) => R0(+x, +y, +w, +h, 'r', +rx))
        .replace(F_RE, () => { const f = figs[i++]; return F0(f.x, f.y, f.s, f.c, f.b); });
    }
    const W = p.W, H = p.H;
    // Sketch heads are 24 units wide at s = 1; this scale makes the owner's head that wide.
    const faceK = s => 24 * s / (p.hw * W);
    // Chin-anchored: the owner's chin lands where the sketch figure's head ends (y + 13s),
    // so text drawn 'under the chin' clears a head that is bigger than the sketch figure's.
    const place = (fx, fy, s, k) => {
      const headY = fy + 13 * s - p.hh / 2 * H * k;
      return { k, x: fx - p.cx * W * k, y: headY - p.cy * H * k };
    };

    // A photo slot covers its rect at the owner's real framing (never smaller than the sketch figure),
    // with the face moved to where the sketch puts the figure's head; any uncovered strip shows a blurred fill.
    let out = src.replace(RR_RE, (m, x, y, w, h, rx) => {
      x = +x; y = +y; w = +w; h = +h; rx = +rx;
      // The last figure inside the rect is the one standing on this ground; earlier ones sit inside cards drawn over it.
      const f = figs.filter(f => !f.slot && f.x >= x && f.x <= x + w && f.y >= y && f.y <= y + h).pop();
      const fig = f || { x: x + w / 2, y: y + h * .6, s: w / 90 };
      const k = Math.max(w / W, h / H, faceK(fig.s));
      const pl = place(fig.x, fig.y, fig.s, k);
      if (W * k >= w) pl.x = Math.min(x, Math.max(x + w - W * k, pl.x));
      if (f) f.slot = pl;
      const ck = Math.max(w / W, h / H);
      const id = 'ph' + (++uid);
      return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>` +
        `<g clip-path="url(#${id})">${R0(x, y, w, h, 'r', rx)}` +
        img(p.src, x + (w - W * ck) / 2, y + (h - H * ck) / 2, W * ck, H * ck, ' filter="url(#skblur)"') +
        img(p.src, pl.x, pl.y, W * k, H * k, ' mask="url(#skfeather)"') + `</g>`;
    });

    // A figure already shown by its photo slot needs nothing, unless the style puts it in front of something (outlined 'o').
    let i = 0;
    out = out.replace(F_RE, () => {
      const f = figs[i++];
      const outline = /\bo{1,2}\b/.test(f.c);
      if (f.slot && !outline) return '';
      const pl = f.slot || place(f.x, f.y, f.s, faceK(f.s));
      const k = pl.k;
      const fade = /\bfl\b/.test(f.c) ? ' opacity=".8"' : '';
      const id = 'pf' + (++uid);
      if (p.cutout) {
        const filt = outline ? ` filter="url(#${/\boo\b/.test(f.c) ? 'skout2' : 'skout'})"` : '';
        return `<clipPath id="${id}"><rect x="-50" y="-200" width="190" height="${f.b + 200}"/></clipPath>` +
          `<g clip-path="url(#${id})"${fade}>${img(p.cutout, pl.x, pl.y, W * k, H * k, filt)}</g>`;
      }
      // No cutout: the photo seen through a head-and-shoulders silhouette sized to the owner's head.
      const cx = pl.x + p.cx * W * k, cy = pl.y + p.cy * H * k, rx = p.hw * W * k / 2, ry = p.hh * H * k / 2;
      const d = `M${n2(cx - 2.4 * rx)} ${f.b} Q${n2(cx - 2.4 * rx)} ${n2(cy + ry * 1.1)} ${n2(cx)} ${n2(cy + ry * .92)} Q${n2(cx + 2.4 * rx)} ${n2(cy + ry * 1.1)} ${n2(cx + 2.4 * rx)} ${f.b} Z`;
      const shape = `<ellipse cx="${n2(cx)}" cy="${n2(cy)}" rx="${n2(rx * 1.04)}" ry="${n2(ry)}"/><path d="${d}"/>`;
      const ring = outline ? `<g fill="none" stroke="#fff" stroke-width="${/\boo\b/.test(f.c) ? 2.4 : 1.4}">${shape}</g>` : '';
      return `<clipPath id="${id}">${shape}</clipPath>${ring}<g clip-path="url(#${id})"${fade}>${img(p.src, pl.x, pl.y, W * k, H * k)}</g>`;
    });
    return out;
  }

  window.sketchSVG = (code, label) => window.SKETCH[code]
    ? `<svg class="skv" viewBox="0 0 90 160" role="img" aria-label="Düzen çizimi: ${label}"><g clip-path="url(#skclip)">${resolve(window.SKETCH[code])}</g><rect width="90" height="160" rx="7" class="frame"/></svg>`
    : '';
  window.SKETCH_DEFS = DEFS;
})();
