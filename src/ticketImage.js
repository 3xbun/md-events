import * as QRCode from "qrcode";

/**
 * Canvas renderer for the customer e-ticket (PNG download).
 *
 * Kept dependency-free (the project already ships `qrcode`) so the ticket can
 * be saved from any phone browser without a screenshot.
 */

const W = 900;
const H = 1600;
const PAD = 56;
const FONT_STACK = '"IBM Plex Sans Thai", system-ui, sans-serif';

const C = {
  bg: "#0d1117",
  surface: "#161b22",
  surface2: "#1f2630",
  border: "#30363d",
  text: "#e6edf3",
  muted: "#8b949e",
  accent: "#38bdf8",
  gold: "#e3b341",
  green: "#2ea043",
  red: "#fb7185",
};

const font = (weight, size) => `${weight} ${size}px ${FONT_STACK}`;

/** Grapheme-safe split so Thai combining marks are never cut in half. */
function graphemes(text) {
  const s = String(text ?? "");
  try {
    return [...new Intl.Segmenter("th", { granularity: "grapheme" }).segment(s)].map(
      (x) => x.segment
    );
  } catch {
    return Array.from(s);
  }
}

function wrapText(ctx, text, maxWidth, maxLines = 2) {
  const chars = graphemes(String(text ?? "").replace(/\s+/g, " ").trim());
  const lines = [];
  let cur = "";
  let truncated = false;
  for (const ch of chars) {
    const test = cur + ch;
    if (cur && ctx.measureText(test).width > maxWidth) {
      lines.push(cur.trimEnd());
      cur = ch === " " ? "" : ch;
      if (lines.length === maxLines) {
        truncated = true;
        break;
      }
    } else {
      cur = test;
    }
  }
  if (!truncated && cur.trim()) lines.push(cur.trimEnd());
  if (truncated && lines.length) {
    let last = lines[lines.length - 1];
    while (last && ctx.measureText(last + "…").width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[lines.length - 1] = last + "…";
  }
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function statusPaint(statusKey) {
  if (statusKey === "confirmed") return { color: C.green, label: "" };
  if (statusKey === "cancelled") return { color: C.red, label: "" };
  return { color: C.gold, label: "" };
}

/**
 * Build the ticket canvas.
 * data: { title, venue, showDate, startTime, seats, name, code, total,
 *         statusKey, statusLabel, shareUrl, labels: {...} }
 */
export async function buildTicketCanvas(data) {
  // Make sure the Thai webfont is actually available to canvas.
  try {
    if (document.fonts?.ready) await document.fonts.ready;
    if (document.fonts?.load) {
      await Promise.all([
        document.fonts.load(font(700, 52), data.title || ""),
        document.fonts.load(font(400, 26), data.venue || ""),
      ]);
    }
  } catch {
    /* fall back to system font */
  }

  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  // Accent bar
  ctx.fillStyle = C.accent;
  ctx.fillRect(0, 0, W, 10);

  let y = 74;

  // Brand
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = C.accent;
  ctx.font = font(600, 20);
  ctx.letterSpacing = "3px";
  ctx.fillText("MATER DEI EVENTS", PAD, y);
  ctx.letterSpacing = "0px";

  // Status pill (top right)
  const st = statusPaint(data.statusKey);
  const statusText = String(data.statusLabel || "").toUpperCase();
  if (statusText) {
    ctx.font = font(700, 18);
    const tw = ctx.measureText(statusText).width;
    const pw = tw + 34;
    const ph = 38;
    roundRect(ctx, W - PAD - pw, y - 26, pw, ph, 19);
    ctx.fillStyle = st.color;
    ctx.fill();
    ctx.fillStyle = "#06121f";
    ctx.textAlign = "center";
    ctx.fillText(statusText, W - PAD - pw / 2, y + 1);
    ctx.textAlign = "left";
  }

  y += 82;

  // Event title
  ctx.fillStyle = C.text;
  ctx.font = font(700, 52);
  const titleLines = wrapText(ctx, data.title || "", W - PAD * 2, 2);
  for (const line of titleLines) {
    ctx.fillText(line, PAD, y);
    y += 62;
  }
  y += 6;

  // Venue
  if (data.venue) {
    ctx.fillStyle = C.muted;
    ctx.font = font(400, 24);
    const venueLines = wrapText(ctx, data.venue, W - PAD * 2, 1);
    ctx.fillText(venueLines[0] || "", PAD, y);
    y += 38;
  }

  // Dashed divider
  y += 12;
  ctx.save();
  ctx.strokeStyle = C.border;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(W - PAD, y);
  ctx.stroke();
  ctx.restore();
  y += 46;

  // Labels
  const L = data.labels || {};
  ctx.fillStyle = C.muted;
  ctx.font = font(500, 20);
  ctx.fillText(String(L.showDate || "SHOW DATE").toUpperCase(), PAD, y);
  ctx.fillText(String(L.showTime || "SHOW TIME").toUpperCase(), PAD + 470, y);
  y += 46;

  ctx.fillStyle = C.text;
  ctx.font = font(700, 46);
  ctx.fillText(data.showDate || "—", PAD, y);
  ctx.fillText(data.startTime || "—", PAD + 470, y);
  y += 62;

  // Seats
  ctx.fillStyle = C.muted;
  ctx.font = font(500, 20);
  ctx.fillText(String(L.seats || "SEATS").toUpperCase(), PAD, y);
  y += 52;
  ctx.fillStyle = C.accent;
  ctx.font = font(700, 50);
  const seatLines = wrapText(ctx, (data.seats || []).join(" · "), W - PAD * 2, 2);
  for (const line of seatLines) {
    ctx.fillText(line, PAD, y);
    y += 58;
  }
  y += 18;

  // Name + code
  ctx.fillStyle = C.muted;
  ctx.font = font(500, 20);
  ctx.fillText(String(L.holder || "NAME").toUpperCase(), PAD, y);
  ctx.fillText(String(L.code || "BOOKING CODE").toUpperCase(), PAD + 470, y);
  y += 40;
  ctx.fillStyle = C.text;
  ctx.font = font(600, 30);
  ctx.fillText((wrapText(ctx, data.name || "—", 400, 1)[0] || "—"), PAD, y);
  ctx.font = font(700, 32);
  ctx.fillText(data.code || "—", PAD + 470, y);
  y += 60;

  // QR block
  const qrSize = 300;
  const qrX = (W - qrSize) / 2;
  const qrY = y + 10;
  let qrUrl = "";
  try {
    qrUrl = await QRCode.toDataURL(data.shareUrl || "", {
      width: 600,
      margin: 1,
      color: { dark: "#06121f", light: "#ffffff" },
    });
  } catch {
    qrUrl = "";
  }
  if (qrUrl) {
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = qrUrl;
    });
    roundRect(ctx, qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 20);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.drawImage(img, qrX, qrY, qrSize, qrSize);
  }

  // Footer (drawn right under the QR, then the canvas is cropped to fit)
  y = qrY + qrSize + 74;
  ctx.fillStyle = C.muted;
  ctx.font = font(400, 20);
  ctx.textAlign = "center";
  ctx.fillText(
    String(L.hint || "Show this ticket at the entrance"),
    W / 2,
    y
  );
  ctx.fillStyle = C.border;
  ctx.fillText(String(data.shareUrl || "").replace(/^https?:\/\//, ""), W / 2, y + 30);
  ctx.textAlign = "left";

  // Crop away the unused space below the footer.
  const finalH = Math.round(y + 74);
  const out = document.createElement("canvas");
  out.width = W * scale;
  out.height = finalH * scale;
  const octx = out.getContext("2d");
  octx.drawImage(
    canvas,
    0,
    0,
    W * scale,
    finalH * scale,
    0,
    0,
    W * scale,
    finalH * scale
  );
  return out;
}

/** Render and download the ticket as a PNG. */
export async function downloadTicketPng(data) {
  const canvas = await buildTicketCanvas(data);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("ticket render failed");
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ticket-${data.code || "reservation"}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
