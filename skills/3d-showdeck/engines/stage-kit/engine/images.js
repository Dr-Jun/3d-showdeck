// Decoded images shared by scenes; main.js preloads them so textures are ready before warm-up.
import * as THREE from 'three';
const cache = new Map();
export function image(src) { let i = cache.get(src); if (!i) { i = new Image(); i.src = src; cache.set(src, i); } return i; }
export const preload = srcs => Promise.all(srcs.map(s => image(s).decode().catch(() => {})));
export function imageTex(src) {
  const img = image(src), t = new THREE.Texture(img);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (img.complete && img.naturalWidth) t.needsUpdate = true; else img.addEventListener('load', () => { t.needsUpdate = true; });
  return t;
}
