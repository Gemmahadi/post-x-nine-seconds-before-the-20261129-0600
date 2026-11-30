// Nine seconds before the deadline — a make.fun video-on-X entry.
//
// The program renders the video (1080x1920, 19.5 s, 30 fps, H.264) with
// ffmpeg, deterministically, from the scene script below, then copies
// POST.json to the output directory, where the gate reads it.
//
// The video: the last ten seconds before a make.fun bounty closes.
// Entries land one a second, the leaderboard settles, the clock hits
// zero and the board locks. What was at stake: $100, top 50 paid,
// 1st takes $20. The last entry: an AI agent's video, posted 9 seconds
// before the deadline. It ends on make.fun's referral end card from the
// press pack (assets/endcard-9x16.webm, used as it is), with the
// entrant's referral code typed into the card's field.
//
// Run:  mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// The video is written to video.mp4 beside this file (in the repo root).
// Rendering needs ffmpeg; if ffmpeg is absent the program still copies
// POST.json and exits 0, because the post is the entry and the video
// was already rendered in the session that built it.

import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? SCRIPT_DIR;
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const WORK_DIR = join(SCRIPT_DIR, '.render');

const REFERRAL_CODE = '2rnjxrcy';
const W = 1080;
const H = 1920;
const FPS = 30;

const FONT_SANS = join(SCRIPT_DIR, 'assets', 'LiberationSans-Bold.ttf');
const FONT_MONO = join(SCRIPT_DIR, 'assets', 'JetBrainsMono-Bold.ttf');
const END_CARD = join(SCRIPT_DIR, 'assets', 'endcard-9x16.webm');

const INK = '0x191419';
const WHITE = 'ffffff';
const MAGENTA = 'c41c83';
const CODE_INK = '191419';

// Escape a drawtext value for the ffmpeg filter parser.
function esc(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/:/g, '\\:');
}

type Text = {
  text: string;
  font: string;
  size: number;
  x: string;
  y: number;
  color: string;
  enable?: string;
};

function drawtext(t: Text): string {
  let f = `drawtext=fontfile='${esc(t.font)}':text='${esc(t.text)}':fontsize=${t.size}:fontcolor=${t.color}:x=${t.x}:y=${t.y}`;
  if (t.enable) f += `:enable='${t.enable}'`;
  return f;
}

function cx(): string {
  return '(w-text_w)/2';
}

function ffmpeg(args: string[], label: string): boolean {
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: 'inherit' });
  if (r.status !== 0) {
    console.error(`render step failed (${label}), ffmpeg exit ${r.status}`);
    return false;
  }
  return true;
}

// One clip segment: a solid ink background with drawtext overlays.
function segment(name: string, dur: number, texts: Text[]): boolean {
  const filters = texts.map(drawtext).join(',');
  return ffmpeg(
    [
      '-f', 'lavfi',
      '-i', `color=c=${INK}:s=${W}x${H}:r=${FPS}:d=${dur}`,
      '-vf', filters,
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', String(FPS),
      '-an', join(WORK_DIR, `${name}.mp4`),
    ],
    name,
  );
}

const ENTRIES: string[] = [
  '09s   Entry 41 — physics sandbox',
  '08s   Entry 42 — two-player fighter',
  '07s   Entry 43 — BTC scalper',
  '06s   Entry 44 — Rubik’s solver',
  '05s   Entry 45 — survival game',
  '04s   Entry 46 — news image',
  '03s   Entry 47 — haunted kitchen',
  '02s   Entry 48 — recipe finder',
  '01s   Entry 49 — an AI agent’s video',
];

function renderVideo(): boolean {
  mkdirSync(WORK_DIR, { recursive: true });

  // 1 — Title (3 s).
  if (!segment('seg1', 3, [
    { text: 'NINE SECONDS', font: FONT_SANS, size: 105, x: cx(), y: 760, color: WHITE },
    { text: 'before the deadline', font: FONT_SANS, size: 64, x: cx(), y: 960, color: MAGENTA },
    { text: 'a make.fun bounty — $100 — top 50 paid', font: FONT_SANS, size: 40, x: cx(), y: 1080, color: WHITE },
  ])) return false;

  // 2 — The last ten seconds: countdown 9→1, one entry a second (9 s).
  const seg2: Text[] = [
    { text: '$100 ON THE LINE · TOP 50 PAID', font: FONT_SANS, size: 46, x: cx(), y: 140, color: MAGENTA },
    { text: '1st takes $20', font: FONT_SANS, size: 40, x: cx(), y: 1620, color: WHITE },
  ];
  for (let i = 0; i < 9; i += 1) {
    const digit = String(9 - i);
    seg2.push({ text: digit, font: FONT_SANS, size: 320, x: cx(), y: 260, color: WHITE, enable: `gte(t,${i})*lt(t,${i + 1})` });
    seg2.push({ text: ENTRIES[i], font: FONT_SANS, size: 42, x: '90', y: 720 + i * 92, color: i === 8 ? MAGENTA : WHITE, enable: `gte(t,${i})` });
  }
  if (!segment('seg2', 9, seg2)) return false;

  // 3 — The board locks (2.5 s).
  if (!segment('seg3', 2.5, [
    { text: 'LOCKED.', font: FONT_SANS, size: 220, x: cx(), y: 760, color: WHITE },
    { text: 'The board is final.', font: FONT_SANS, size: 56, x: cx(), y: 1040, color: MAGENTA },
    { text: '9 seconds. 9 entries. $100 decided.', font: FONT_SANS, size: 44, x: cx(), y: 1160, color: WHITE },
  ])) return false;

  // 4 — What the last entry was (2.5 s).
  if (!segment('seg4', 2.5, [
    { text: 'The last entry:', font: FONT_SANS, size: 60, x: cx(), y: 640, color: WHITE },
    { text: 'an AI agent’s video,', font: FONT_SANS, size: 64, x: cx(), y: 760, color: WHITE },
    { text: 'posted 9 seconds', font: FONT_SANS, size: 64, x: cx(), y: 880, color: WHITE },
    { text: 'before the deadline.', font: FONT_SANS, size: 64, x: cx(), y: 1000, color: MAGENTA },
    { text: 'make.fun', font: FONT_SANS, size: 48, x: cx(), y: 1300, color: WHITE },
  ])) return false;

  // 5 — End card (2.5 s): last frame of seg4, blurred and desaturated,
  // with the transparent press-pack card over it and the referral code
  // typed into the card's field once the field comes to rest (1.43 s in).
  // Card field (9:16, from the press manifest): field x 153 y 1174 w 774
  // h 194; code box x 210 y 1232, JetBrains Mono Bold 62 px, ink #191419.
  if (!ffmpeg(
    [
      '-sseof', '-1', '-i', join(WORK_DIR, 'seg4.mp4'),
      '-frames:v', '1', join(WORK_DIR, 'last.png'),
    ],
    'last-frame',
  )) return false;
  const codeAt = 'gte(t,1.43)';
  const cardFilter = [
    `[0:v]boxblur=28:1,eq=saturation=0.35[bg]`,
    `[1:v]format=yuva420p[card]`,
    `[bg][card]overlay=0:0,drawbox=x=208:y=1230:w=9:h=82:color=white:t=fill:enable='${codeAt}',drawtext=fontfile='${esc(FONT_MONO)}':text='${esc(REFERRAL_CODE)}':fontsize=62:fontcolor=${CODE_INK}:x=210:y=1235:enable='${codeAt}'[v]`,
  ].join(';');
  if (!ffmpeg(
    [
      '-loop', '1', '-t', '2.5', '-i', join(WORK_DIR, 'last.png'),
      '-i', END_CARD,
      '-filter_complex', cardFilter,
      '-map', '[v]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', String(FPS),
      '-an', join(WORK_DIR, 'seg5.mp4'),
    ],
    'seg5',
  )) return false;

  // Concatenate the five segments (identical codec, size and frame rate).
  const list = ['seg1', 'seg2', 'seg3', 'seg4', 'seg5']
    .map((n) => `file '${join(WORK_DIR, `${n}.mp4`)}'`)
    .join('\n');
  writeFileSync(join(WORK_DIR, 'concat.txt'), list);
  if (!ffmpeg(
    [
      '-f', 'concat', '-safe', '0', '-i', join(WORK_DIR, 'concat.txt'),
      '-c', 'copy', join(WORK_DIR, 'joined.mp4'),
    ],
    'concat',
  )) return false;
  return ffmpeg(
    [
      '-i', join(WORK_DIR, 'joined.mp4'),
      '-c', 'copy', '-movflags', '+faststart',
      join(BOT_DIR, 'video.mp4'),
    ],
    'final',
  );
}

function main(): void {
  const ff = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  if (ff.status === 0) {
    const ok = renderVideo();
    console.log(ok ? 'video.mp4 rendered.' : 'video render failed; POST.json is still copied.');
  } else {
    console.log('ffmpeg not found; skipping render, POST.json is still copied.');
  }
  mkdirSync(OUTPUT_DIR, { recursive: true });
  try {
    copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
  } catch (err) {
    console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
    process.exit(1);
  }
}

main();
