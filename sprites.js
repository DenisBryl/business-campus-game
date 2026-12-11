// Pixel art for the game: player sprites, representative portraits, card icons.
// Every sprite is a grid of palette keys drawn onto a canvas at load and exposed
// to CSS as custom properties (--sprite-N, --portrait-N, --icon-NAME).
// Icons are identical for every university and condition.
(function (root) {
  const INK = '#231b2e';

  const SKIN = { s: '#f0be93', S: '#cf8e66' };

  // Character builder options. Clothing avoids the three university colours
  // (burgundy, purple, teal) so the avatar cannot echo one of the programmes.
  const OPTIONS = {
    skin: [
      { s: '#f3c9a4', S: '#d39a74' }, { s: '#e0a47a', S: '#b97a55' },
      { s: '#b9784f', S: '#8f5536' }, { s: '#7d4b31', S: '#5a321f' }
    ],
    hair: ['short', 'curly', 'long', 'bob', 'bun'],
    hairColor: ['#2a2128', '#4a2e1f', '#7a4a2a', '#a85a30', '#d3a85c', '#b3aca4'],
    top: ['#3157a4', '#5b5e66', '#5f7a3a', '#c48a2a', '#2c2a33', '#a4552f'],
    bottom: ['#3b3946', '#2a3160', '#9c8a6c', '#1f1d24']
  };
  const DEFAULT_LOOK = { skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0 };
  const shade = (hex, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
  function normalizeLook(look) {
    const o = { ...DEFAULT_LOOK, ...(look || {}) };
    for (const k of Object.keys(DEFAULT_LOOK)) { const n = OPTIONS[k].length; o[k] = Math.max(0, Math.min(n - 1, Math.round(+o[k] || 0))); }
    return o;
  }
  function lookPalette(look) {
    const l = normalizeLook(look), h = OPTIONS.hairColor[l.hairColor], j = OPTIONS.top[l.top], p = OPTIONS.bottom[l.bottom];
    return { ...OPTIONS.skin[l.skin], h, H: shade(h, .68), j, J: shade(j, .7), w: '#f4efe4', W: '#cfc5b3', p, P: shade(p, .72), o: '#3a2a26', O: '#22181a' };
  }

  // 16 × 24 walking sprite, layered: body, legs (per frame), head (per hair style).
  const HEADS = {
    short: [
      '................',
      '.....kkkkkk.....',
      '....khhhhhhkk...',
      '...khhhhhhhhhk..',
      '...khhhhhhhhhk..',
      '...khHssshhHk...',
      '...khsssssshk...',
      '...kssksskssk...',
      '...kssssssssk...',
      '....kssSSssk....',
      '.....kssssk.....'
    ],
    curly: [
      '.....k.kk.k.....',
      '....khkhhkhkk...',
      '...khhhhhhhhhk..',
      '..khhHhhhhHhhk..',
      '..khhhhhhhhhhk..',
      '...khHssshhHk...',
      '...khsssssshk...',
      '...kssksskssk...',
      '...kssssssssk...',
      '....kssSSssk....',
      '.....kssssk.....'
    ],
    long: [
      '................',
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...khhhhhhhhk...',
      '..khhhhhhhhhhk..',
      '..khhHsssshHhk..',
      '..khhsssssshhk..',
      '..khskssskshhk..',
      '..khssssssshhk..',
      '..khhkssSsskhhk.',
      '..khhhkssskhhhk.',
      '..khhh.....hhhk.',
      '...kh.......hk..'
    ],
    bun: [
      '......kkkk......',
      '.....khhhhk.....',
      '....kkkkkkkk....',
      '...khhhhhhhhk...',
      '...khhhhhhhhk...',
      '...khHssssHhk...',
      '...khsssssshk...',
      '...kssksskssk...',
      '...kssssssssk...',
      '....kssSSssk....',
      '.....kssssk.....'
    ],
    bob: [
      '................',
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '...khhhhhhhhk...',
      '..khhhhhhhhhhk..',
      '..khHHssssHhhk..',
      '..khhsssssshhk..',
      '..khskssskshhk..',
      '..khhssssssHhk..',
      '..kkhkssSsskhk..',
      '...kk.kssssk.k..'
    ]
  };
  const TORSO = [
    '...kjjwwwwjjk...',
    '..kjJjwwwwjJjk..',
    '..kjJjwwwwjJjk..',
    '..kjJjwWWwjJjk..',
    '..kjJjwwwwjJjk..',
    '..ksSjkkkkjSsk..',
    '...kkjjjjjjkk...'
  ];
  const LEGS = [
    [ // idle
      '....kppppppk....',
      '....kpppPppk....',
      '....kppkkppk....',
      '....kppkkppk....',
      '....kPpkkpPk....',
      '...kooOkkoOok...',
      '...kkkk..kkkk...'
    ],
    [ // step: left leg forward
      '....kppppppk....',
      '...kpppkPppk....',
      '...kppk.kppk....',
      '..kppk..kPpk....',
      '..kPpk...kook...',
      '.kooOk...kkkk...',
      '.kkkk...........'
    ],
    [ // step: right leg forward
      '....kppppppk....',
      '....kppPkpppk...',
      '....kppk.kppk...',
      '....kpPk..kppk..',
      '...kook...kpPk..',
      '...kkkk...kOook.',
      '...........kkkk.'
    ]
  ];

  function composeAvatar(look, frame) {
    const grid = Array.from({ length: 24 }, () => '.'.repeat(16).split(''));
    const stamp = (rows, top) => rows.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.' && grid[top + y]) grid[top + y][x] = c; }));
    stamp(TORSO, 11);
    stamp(LEGS[frame], 17);
    stamp(HEADS[OPTIONS.hair[normalizeLook(look).hair]], 0);
    return grid.map(r => r.join(''));
  }

  // 24 × 24 busts of the three representatives, matching the figures on the campus art.
  // Rows are given as left halves and mirrored, so every face is centred and symmetric.
  const mirror = half => half.map(r => r + [...r].reverse().join(''));
  const PORTRAITS = [
    { // Professor, University A: white hair, round glasses, beard, burgundy blazer, bow tie
      pal: { h: '#ece7df', H: '#b9b2a8', s: '#efbd95', S: '#cb8a63', g: '#6b5a70', j: '#8c2c3c', J: '#611d29', w: '#f4efe4', t: '#e2b84b', v: '#c49a5a' },
      rows: mirror([
        '............',
        '.......kkkkk',
        '.....kkhhhhh',
        '....khhhhHhh',
        '...khhhhhhhh',
        '...khhhsssss',
        '...khhshhhss',
        '...kSssggsss',
        '...kSsgskgsg',
        '...kSssggsss',
        '...ksssssssS',
        '...khssssshh',
        '...khhhhhhkk',
        '...khhhhhhhh',
        '....khhhhhhh',
        '.....khhhhhh',
        '......kkhhhh',
        '..kjjjjjkwtt',
        '.kjjjJjjkwwv',
        'kjjjjJjjjwvv',
        'kjjjjJjjjjvv',
        'kjjjjjJjjjvv',
        'kjjjjjJjjjjv',
        'kkkkkkkkkkkk'
      ])
    },
    { // Programme director, University B: curly brown hair, purple suit, earrings
      pal: { h: '#5a3420', H: '#3a2014', s: '#efbd95', S: '#cb8a63', j: '#6b3d9a', J: '#4b2870', w: '#f4efe4', e: '#e2b84b', m: '#b2524b' },
      rows: mirror([
        '.......kk.kk',
        '.....kkhhkhh',
        '....khhhhhhh',
        '...khhhHhhhh',
        '..khhhhhhhhh',
        '..khhhhsssss',
        '..khhhssssss',
        '..khhsssksss',
        '..khhsssssss',
        '..khhssssssS',
        '..kehsssssmm',
        '..khhhksssss',
        '.khhhhhkssss',
        '.khhhhhhkkss',
        '.khhhhhhhkss',
        '..khhhkkkkss',
        '...kkjjjjkww',
        '..kjjjjJjjkw',
        '.kjjjjjJjjkw',
        '.kjjjjjjJjjw',
        'kjjjjjjjJjjw',
        'kjjjjjjjjJjw',
        'kjjjjjjjjJjj',
        'kkkkkkkkkkkk'
      ])
    },
    { // Management expert, University C: curly dark hair, square glasses, stubble, teal sweater, lanyard
      pal: { h: '#3d2a20', H: '#241712', s: '#efbd95', S: '#cb8a63', b: '#8a6a55', g: '#4a3a52', j: '#2a7f7c', J: '#1b5a58', w: '#f4efe4', l: '#3157a4', c: '#f4efe4' },
      rows: mirror([
        '.......kk.kk',
        '.....kkhhkhh',
        '....khhhhhhh',
        '...khhHhhhhh',
        '...khhhhhhhh',
        '...khhhhsssh',
        '...khhssssss',
        '...khsssssss',
        '...kSsggggss',
        '...kSsgskgsg',
        '...kSsggggss',
        '...ksssssssS',
        '....kbssssbb',
        '....kbbbsskk',
        '.....kbbbbbb',
        '......kkbbbb',
        '....kkkkksss',
        '..kjjjjjjlww',
        '.kjjjJjjjjlw',
        'kjjjjJjjjjjl',
        'kjjjjJjjjjjl',
        'kjjjjJjjjjcc',
        'kjjjjjJjjjcc',
        'kkkkkkkkkkkk'
      ])
    }
  ];

  // 16 × 16 icons.
  const ICONS = {
    program: { // open book with a coin: programme content and cost
      pal: { p: '#f7f0df', P: '#d8ccb2', l: '#8b7f72', c: '#e2b84b', C: '#a77b23' },
      rows: [
        '................',
        '................',
        '.kkkkk....kkkkk.',
        'kpppppkkkkpppppk',
        'kpllllpPPpllllpk',
        'kppppppPPppppppk',
        'kpllllpPPpllllpk',
        'kppppppPPppppppk',
        'kpllllpPPkkkkkpk',
        'kppppppPPkcccckk',
        'kpllllpPkccCcccC',
        'kppppppkkcCcccCk',
        'kkkkkkkkkcccccCk',
        '.........kCCCCk.',
        '..........kkkk..',
        '................'
      ]
    },
    defense: { // presentation board on an easel
      pal: { b: '#f7f0df', B: '#d8ccb2', l: '#8b7f72', g: '#5a9a3c', y: '#e2b84b', w: '#8a6a55' },
      rows: [
        '.......kk.......',
        'kkkkkkkkkkkkkkkk',
        'kbbbbbbbbbbbbbbk',
        'kbbbbbbbbbbyybbk',
        'kbbbbbbbbbbyybbk',
        'kbbbbbbggbbyybbk',
        'kbbbbbbggbbyybbk',
        'kbbllbbggbbyybbk',
        'kbbllbbggbbyybbk',
        'kbbbbbbbbbbbbbbk',
        'kBBBBBBBBBBBBBBk',
        'kkkkkkkkkkkkkkkk',
        '.....kw..wk.....',
        '....kw....wk....',
        '...kw......wk...',
        '..kk........kk..'
      ]
    },
    brand: { // hanging banner, like those on every building
      pal: { p: '#8a6a55', b: '#f7f0df', B: '#d8ccb2', m: '#5b4f63' },
      rows: [
        '................',
        '.kkkkkkkkkkkkkk.',
        'kppppppppppppppk',
        '.kkkkkkkkkkkkkk.',
        '..kbbbbbbbbbbk..',
        '..kbbbbbbbbbbk..',
        '..kbbbmmmmbbbk..',
        '..kbbmbbbbmbbk..',
        '..kbbmbbbbmbbk..',
        '..kbbbmmmmbbbk..',
        '..kbbbbbbbbbbk..',
        '..kBbbbbbbbbBk..',
        '..kBBbbbbbbBBk..',
        '..kBBBkbbkBBBk..',
        '..kBBk..kk.kBk..',
        '..kkk.......kk..'
      ]
    },
    ai: { // microchip with a spark
      pal: { c: '#5b4f63', C: '#3e3546', a: '#c6e83a', A: '#8db127', s: '#e2b84b' },
      rows: [
        '............s...',
        '...k.k.k.k.sss..',
        '...k.k.k.k..s...',
        '.kkkkkkkkkkk....',
        '..kcccccccck....',
        'kkkcaaaaaackkk..',
        '..kcaAAAAack....',
        'kkkcaAccAackkk..',
        '..kcaAccAack....',
        'kkkcaAAAAackkk..',
        '..kcaaaaaack....',
        '..kcccccccck....',
        '.kkkkkkkkkkk....',
        '...k.k.k.k......',
        '...k.k.k.k......',
        '................'
      ]
    },
    coin: {
      pal: { c: '#e2b84b', C: '#a77b23', w: '#f6dc8a' },
      rows: [
        '................',
        '................',
        '.....kkkkkk.....',
        '....kccccccK....',
        '...kcwwccccCk...',
        '..kcwccCCccCCk..',
        '..kccccCcccCCk..',
        '..kcccCCccccCk..',
        '..kcccccCcccCk..',
        '..kccccCCccCCk..',
        '..kcccccccccCk..',
        '...kcccccccCk...',
        '....kCCCCCCk....',
        '.....kkkkkk.....',
        '................',
        '................'
      ]
    },
    flag: {
      pal: { p: '#8a6a55', f: '#c6e83a', F: '#8db127', g: '#231b2e' },
      rows: [
        '................',
        '..kk............',
        '..kpkkkkkkkkk...',
        '..kpkfffffffk...',
        '..kpkffffffgk...',
        '..kpkfffffggk...',
        '..kpkffgfgfgk...',
        '..kpkfgggggfk...',
        '..kpkFFFFFFFk...',
        '..kpkkkkkkkkk...',
        '..kpk...........',
        '..kpk...........',
        '..kpk...........',
        '.kkpkk..........',
        '.kpppk..........',
        '.kkkkk..........'
      ]
    },
    check: {
      pal: { g: '#5a9a3c' },
      rows: [
        '................',
        '................',
        '................',
        '............kk..',
        '...........kgk..',
        '..........kggk..',
        '..kk.....kggk...',
        '..kgk...kggk....',
        '..kggk.kggk.....',
        '...kggkggk......',
        '....kgggk.......',
        '.....kgk........',
        '......k.........',
        '................',
        '................',
        '................'
      ]
    }
  };

  function paint(rows, pal, scale = 1, soft = true) {
    const h = rows.length, w = Math.max(...rows.map(r => r.length));
    const canvas = document.createElement('canvas');
    canvas.width = w * scale; canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '.' || c === ' ') return;
      const color = c === 'k' || c === 'K' ? INK : pal[c];
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }));
    return soft ? soften(canvas) : canvas;
  }

  // Gives the flat sprites the same soft pixel look as the down-sampled campus art:
  // outlines take on the colour they border, then a light blur mixes neighbouring
  // pixels and feathers the silhouette (alpha included).
  function soften(canvas) {
    const w = canvas.width, h = canvas.height, ctx = canvas.getContext('2d');
    const img = ctx.getImageData(0, 0, w, h), d = img.data, src = new Uint8ClampedArray(d);
    const at = (x, y) => (y * w + x) * 4, isInk = i => src[i + 3] && src[i] === 0x23 && src[i + 1] === 0x1b && src[i + 2] === 0x2e;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = at(x, y); if (!isInk(i)) continue;
      let r = 0, g = 0, b = 0, n = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const k = at(X, Y); if (!src[k + 3] || isInk(k)) continue; r += src[k]; g += src[k + 1]; b += src[k + 2]; n++;
      }
      if (n) { d[i] = .6 * 0x23 + .4 * r / n; d[i + 1] = .6 * 0x1b + .4 * g / n; d[i + 2] = .6 * 0x2e + .4 * b / n; }
    }
    const t = new Uint8ClampedArray(d), K = [[0, 0, 8], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, .5], [-1, 1, .5], [1, -1, .5], [-1, -1, .5]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0, ws = 0;
      for (const [dx, dy, k] of K) {
        const X = x + dx, Y = y + dy; ws += k; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const i = at(X, Y), al = t[i + 3] / 255; r += t[i] * al * k; g += t[i + 1] * al * k; b += t[i + 2] * al * k; a += al * k;
      }
      const i = at(x, y);
      if (a > 0) { d[i] = r / a; d[i + 1] = g / a; d[i + 2] = b / a; }
      d[i + 3] = Math.round(255 * Math.min(1, a / ws * 1.12));
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function sheet(look) {
    const pal = { ...SKIN, ...lookPalette(look) };
    const frames = [0, 1, 2].map(f => paint(composeAvatar(look, f), pal));
    const canvas = document.createElement('canvas');
    canvas.width = 16 * 3; canvas.height = 24;
    const ctx = canvas.getContext('2d');
    frames.forEach((f, n) => ctx.drawImage(f, n * 16, 0));
    return canvas;
  }

  const url = canvas => `url("${canvas.toDataURL('image/png')}")`;
  function install() {
    const style = document.documentElement.style;
    setLook(DEFAULT_LOOK);
    PORTRAITS.forEach((p, i) => style.setProperty(`--portrait-${i}`, url(paint(p.rows, { ...SKIN, ...p.pal }))));
    Object.entries(ICONS).forEach(([name, icon]) => style.setProperty(`--icon-${name}`, url(paint(icon.rows, icon.pal))));
  }

  function idleOf(look) {
    const s = sheet(look), idle = document.createElement('canvas');
    idle.width = 16; idle.height = 24;
    idle.getContext('2d').drawImage(s, 0, 0, 16, 24, 0, 0, 16, 24);
    return { sheet: s, idle };
  }
  // The player's own look, used by the map sprite and the quest-log portrait.
  function setLook(look) {
    const { sheet: s, idle } = idleOf(look), style = document.documentElement.style;
    style.setProperty('--sprite-me', url(s));
    style.setProperty('--avatar-me', url(idle));
  }
  const previewURL = look => idleOf(look).idle.toDataURL('image/png');

  root.PixelArt = { mirror, OPTIONS, DEFAULT_LOOK, normalizeLook, setLook, previewURL, HEADS, TORSO, LEGS, PORTRAITS, ICONS, composeAvatar, paint, install };
  if (typeof document !== 'undefined') install();
})(typeof window !== 'undefined' ? window : globalThis);
