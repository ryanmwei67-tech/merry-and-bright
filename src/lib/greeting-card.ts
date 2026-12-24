import { readToken, seededRandom } from "@/lib/festive";

export interface CardMessage {
  id: string;
  label: string;
  text: string;
}

export const CARD_MESSAGES: readonly CardMessage[] = [
  {
    id: "warm",
    label: "Warm and cozy",
    text: "May your home be filled with warmth, your heart with joy, and your days with the gentle glow of the season.",
  },
  {
    id: "magic",
    label: "A little magic",
    text: "Wishing you a Christmas wrapped in wonder, sprinkled with starlight, and a New Year full of bright new beginnings.",
  },
  {
    id: "friend",
    label: "For a dear friend",
    text: "Thank you for being one of the brightest lights in my year. Here is to more laughter and more memories in 2027.",
  },
  {
    id: "family",
    label: "For family",
    text: "No gift under the tree compares to having you in my life. Merry Christmas, and may the New Year keep us close.",
  },
  {
    id: "newyear",
    label: "New Year cheer",
    text: "May 2027 bring you good health, bold dreams, and every happiness you have been hoping for. Cheers to what comes next.",
  },
];

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

export interface CardContent {
  from: string;
  to: string;
  message: string;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Shrinks the font until the text fits on one line. */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  size: number,
  font: (px: number) => string,
): void {
  let px = size;
  ctx.font = font(px);
  while (ctx.measureText(text).width > maxWidth && px > 28) {
    px -= 4;
    ctx.font = font(px);
  }
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, outer: number, inner: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

async function loadFonts(): Promise<void> {
  await Promise.all([
    document.fonts.load('120px "Great Vibes"'),
    document.fonts.load('500 44px "Cormorant Garamond"'),
    document.fonts.load('italic 500 44px "Cormorant Garamond"'),
    document.fonts.load('600 28px "DM Sans"'),
  ]);
}

export async function drawGreetingCard(canvas: HTMLCanvasElement, content: CardContent): Promise<void> {
  await loadFonts();
  const W = CARD_WIDTH;
  const H = CARD_HEIGHT;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");

  const night = readToken("--night");
  const nightDeep = readToken("--night-deep");
  const gold = readToken("--gold");
  const goldSoft = readToken("--gold-soft");
  const snow = readToken("--snow");
  const red = readToken("--primary");
  const pine = readToken("--pine");
  const pineDeep = readToken("--pine-deep");
  const bark = readToken("--bark");
  const pineBright = readToken("--pine-bright");

  // night sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, night);
  sky.addColorStop(1, nightDeep);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // warm glow behind the heading
  const glow = ctx.createRadialGradient(W / 2, 330, 0, W / 2, 330, 620);
  glow.addColorStop(0, gold);
  glow.addColorStop(1, "transparent");
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;

  // stars and snow
  const rand = seededRandom(2027);
  for (let i = 0; i < 150; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 0.8 + rand() * 2.6;
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    ctx.fillStyle = i % 5 === 0 ? goldSoft : snow;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // snowy hills
  ctx.fillStyle = snow;
  ctx.globalAlpha = 0.1;
  ctx.beginPath();
  ctx.moveTo(0, H - 190);
  ctx.bezierCurveTo(W * 0.3, H - 300, W * 0.6, H - 120, W, H - 250);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.fill();
  ctx.globalAlpha = 0.16;
  ctx.beginPath();
  ctx.moveTo(0, H - 110);
  ctx.bezierCurveTo(W * 0.35, H - 210, W * 0.7, H - 60, W, H - 150);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.fill();
  ctx.globalAlpha = 1;

  // small trees on the hills
  const tree = (cx: number, base: number, s: number) => {
    ctx.fillStyle = bark;
    ctx.fillRect(cx - 7 * s, base - 22 * s, 14 * s, 26 * s);
    const tiers: ReadonlyArray<readonly [number, number, number]> = [
      [base - 20 * s, 62 * s, 74 * s],
      [base - 62 * s, 48 * s, 66 * s],
      [base - 100 * s, 34 * s, 56 * s],
    ];
    tiers.forEach(([y, half, h], i) => {
      ctx.fillStyle = i % 2 === 0 ? pineDeep : pine;
      ctx.beginPath();
      ctx.moveTo(cx - half, y);
      ctx.lineTo(cx + half, y);
      ctx.lineTo(cx, y - h);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = gold;
    star(ctx, cx, base - 160 * s, 13 * s, 5.5 * s);
    const dots: ReadonlyArray<readonly [number, number, string]> = [
      [-22, -40, red], [18, -52, gold], [-8, -82, snow], [14, -98, red], [-4, -122, pineBright],
    ];
    for (const [dx, dy, color] of dots) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx + dx * s, base + dy * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  tree(170, H - 150, 1.25);
  tree(W - 170, H - 170, 1.05);

  // gold frame
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 44, W - 88, H - 88);
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(60, 60, W - 120, H - 120);
  ctx.globalAlpha = 1;
  ctx.fillStyle = gold;
  for (const [x, y] of [[44, 44], [W - 44, 44], [44, H - 44], [W - 44, H - 44]] as const) {
    star(ctx, x, y, 18, 7.5);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // top star
  ctx.shadowColor = gold;
  ctx.shadowBlur = 40;
  ctx.fillStyle = gold;
  star(ctx, W / 2, 170, 38, 16);
  ctx.shadowBlur = 0;

  // heading
  const headGrad = ctx.createLinearGradient(W * 0.2, 0, W * 0.8, 0);
  headGrad.addColorStop(0, gold);
  headGrad.addColorStop(0.5, goldSoft);
  headGrad.addColorStop(1, gold);
  ctx.fillStyle = headGrad;
  ctx.shadowColor = gold;
  ctx.shadowBlur = 24;
  ctx.font = '150px "Great Vibes"';
  ctx.fillText("Merry Christmas", W / 2, 370);
  ctx.shadowBlur = 0;

  ctx.fillStyle = snow;
  ctx.font = '600 30px "DM Sans"';
  // letter spacing is not available everywhere, so space the capitals by hand
  ctx.fillText("&  H A P P Y   N E W   Y E A R   2 0 2 7", W / 2, 440);

  // divider
  ctx.strokeStyle = gold;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 190, 500);
  ctx.lineTo(W / 2 - 30, 500);
  ctx.moveTo(W / 2 + 30, 500);
  ctx.lineTo(W / 2 + 190, 500);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.arc(W / 2, 500, 9, 0, Math.PI * 2);
  ctx.fill();

  // recipient
  const maxText = W - 240;
  ctx.fillStyle = goldSoft;
  fitFont(ctx, `Dear ${content.to},`, maxText, 68, (px) => `italic 500 ${px}px "Cormorant Garamond"`);
  ctx.fillText(`Dear ${content.to},`, W / 2, 610);

  // message
  ctx.fillStyle = snow;
  ctx.font = '500 48px "Cormorant Garamond"';
  const lines = wrap(ctx, content.message, maxText);
  const lineHeight = 66;
  let y = 705;
  for (const line of lines) {
    ctx.fillText(line, W / 2, y);
    y += lineHeight;
  }

  // sender
  y += 34;
  ctx.fillStyle = snow;
  ctx.globalAlpha = 0.8;
  ctx.font = '600 26px "DM Sans"';
  ctx.fillText("W I T H   L O V E ,", W / 2, y);
  ctx.globalAlpha = 1;
  ctx.fillStyle = headGrad;
  fitFont(ctx, content.from, maxText, 96, (px) => `${px}px "Great Vibes"`);
  ctx.fillText(content.from, W / 2, y + 100);
}

export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not create the card image"))), "image/png");
  });
}
