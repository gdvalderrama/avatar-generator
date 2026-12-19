// Every PNG in src/assets/alpaca/<layer>/<style>.png becomes a style option,
// so adding or removing a file there is enough to change the picker.
const files = import.meta.glob("../assets/alpaca/*/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});

// Draw order, bottom to top.
export const LAYER_ORDER = [
  "backgrounds",
  "leg",
  "ears",
  "neck",
  "nose",
  "mouth",
  "hair",
  "eyes",
  "accessories",
];

// Order of the layer buttons in the picker.
export const PICKER_ORDER = [
  "backgrounds",
  "ears",
  "leg",
  "neck",
  "hair",
  "nose",
  "eyes",
  "mouth",
  "accessories",
];

export const DEFAULT_STYLES = Object.freeze({
  backgrounds: "blue50",
  leg: "default",
  ears: "default",
  neck: "default",
  nose: "default",
  mouth: "default",
  hair: "default",
  eyes: "default",
  accessories: "default",
});

// Turns a { "<path>/<layer>/<style>.png": url } map into style lists and URLs.
export function buildLayers(fileMap) {
  const urls = {};
  for (const [path, url] of Object.entries(fileMap)) {
    const match = path.match(/\/([^/]+)\/([^/]+)\.png$/);
    if (!match) continue;
    const [, layer, style] = match;
    (urls[layer] ??= {})[style] = url;
  }
  const styles = {};
  for (const layer of LAYER_ORDER) {
    styles[layer] = Object.keys(urls[layer] ?? {}).sort();
  }
  return { urls, styles };
}

const { urls, styles } = buildLayers(files);

export const STYLES = styles;

export function layerUrl(layer, style) {
  return urls[layer]?.[style];
}
