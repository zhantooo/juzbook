/**
 * Жаттығуларда аталатын суреттер мен дыбыстар.
 *
 * Оқушы `<img src="abai.jpg">` деп жазғанда алдын ала көруде нақты сурет
 * шығуы керек. Файлдарды сақтамаймыз: олар осы жерде SVG мен WAV болып құралады.
 */
const picture = (background: string, emoji: string, caption: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160"><rect width="240" height="160" fill="${background}"/><text x="120" y="88" font-size="64" text-anchor="middle">${emoji}</text><text x="120" y="140" font-size="18" text-anchor="middle" font-family="sans-serif" fill="#0f172a">${caption}</text></svg>`
  )}`;

const IMAGES: Record<string, string> = {
  "smile.png": `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><text y="40" font-size="40">🙂</text></svg>'
  )}`,
  "abai.jpg": picture("#fde68a", "📜", "Абай"),
  "comp.jpg": picture("#bae6fd", "💻", "Компьютер"),
  "picture.jpg": picture("#bbf7d0", "🏔️", "Алатау"),
  "poster.jpg": picture("#ddd6fe", "🎬", "Видео"),
  "map.jpg": picture("#fecdd3", "🗺️", "Карта"),
  "fon.jpg": `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#e0f2fe"/><circle cx="20" cy="20" r="6" fill="#7dd3fc"/></svg>'
  )}`
};

/** Екі секундтық қарапайым дыбыс: 8 кГц, 8 бит, моно WAV */
function tone(): string {
  const rate = 8000;
  const length = rate * 2;
  const bytes = new Uint8Array(44 + length);
  const view = new DataView(bytes.buffer);
  const ascii = (offset: number, value: string) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  ascii(0, "RIFF");
  view.setUint32(4, 36 + length, true);
  ascii(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  ascii(36, "data");
  view.setUint32(40, length, true);
  for (let i = 0; i < length; i += 1) {
    const frequency = [262, 330, 392, 523][Math.floor((i / length) * 4)];
    bytes[44 + i] = 128 + Math.round(40 * Math.sin((2 * Math.PI * frequency * i) / rate));
  }
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return `data:audio/wav;base64,${btoa(binary)}`;
}

let cachedTone: string | null = null;

/** Файл атауы бойынша мазмұн береді; белгісіз файлға null */
export function resolveAsset(path: string): string | null {
  if (/^(https?:|data:|mailto:|#|\/\/)/i.test(path)) {
    return null;
  }
  const name = path.split("/").pop()?.toLowerCase() ?? "";
  if (IMAGES[name]) {
    return IMAGES[name];
  }
  if (/\.(mp3|wav|mid)$/.test(name)) {
    cachedTone ??= tone();
    return cachedTone;
  }
  return null;
}
