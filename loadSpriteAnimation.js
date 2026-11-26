import animation from "./assets/animation.json";

const bundledFrames = import.meta.glob("./assets/frames/*.png", {
  eager: true,
  import: "default",
});

const cache = new Map();

function directoryOf(url) {
  const clean = String(url || "").split(/[?#]/)[0];
  const index = clean.lastIndexOf("/");
  return index > 0 ? clean.slice(0, index) : "";
}

function bundledSrc(file) {
  const name = String(file).split("/").pop();
  const match = Object.entries(bundledFrames).find(([path]) => path.endsWith(`/${name}`));
  return match ? match[1] : "";
}

function resolveSrc(file, base) {
  const local = !base ? bundledSrc(file) : "";
  if (local) return local;
  if (/^(https?:|data:|\/)/.test(file)) return file;
  const prefix = String(base || "").replace(/\/$/, "");
  if (!prefix) return "";
  return `${prefix}/${String(file).replace(/^\//, "")}`;
}

function loadImage(src) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

async function readAnimation(data, base) {
  const scale = Number(data?.scale) > 0 ? Number(data.scale) : 1;
  const listed = Array.isArray(data?.frames) ? data.frames : [];
  const frames = [];

  for (const frame of listed) {
    const file = frame?.src || frame?.file;
    if (!file) continue;
    const src = resolveSrc(String(file), base);
    if (!src) continue;
    const image = await loadImage(src);
    if (!image) continue;
    const width = Number(frame.width) || image.naturalWidth;
    const height = Number(frame.height) || image.naturalHeight;
    frames.push({
      src,
      image,
      duration: Number(frame.duration) > 0 ? Number(frame.duration) : 80,
      width: Math.round(width * scale),
      height: Math.round(height * scale),
    });
  }

  return frames.length ? frames : null;
}

async function fetchAnimation(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = await response.json();
    return readAnimation(data, data?.base || directoryOf(url));
  } catch {
    return null;
  }
}

export default function loadSpriteAnimation(url) {
  const key = url || "local";
  if (!cache.has(key)) {
    const pending = url ? fetchAnimation(url) : readAnimation(animation, "");
    cache.set(key, pending);
  }
  return cache.get(key);
}
