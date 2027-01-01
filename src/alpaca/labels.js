import { DEFAULT_STYLES, LAYER_ORDER } from "./layers.js";

const LAYER_NAMES = {
  backgrounds: "Background",
  leg: "Leg",
  ears: "Ears",
  neck: "Neck",
  nose: "Nose",
  mouth: "Mouth",
  hair: "Hair",
  eyes: "Eyes",
  accessories: "Accessory",
};

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatLayerName(layer) {
  return LAYER_NAMES[layer] ?? capitalize(layer.replace(/-/g, " "));
}

// "tilt-backward" -> "Tilt backward", "darkblue30" -> "Dark blue 30".
export function formatStyleName(layer, style) {
  if (style === "default") return layer === "accessories" ? "None" : "Default";
  const words = style
    .replace(/-/g, " ")
    .replace(/^darkblue/, "dark blue")
    .replace(/([a-z])(\d)/g, "$1 $2");
  return capitalize(words);
}

// File name for a download: the styles that differ from the default, in
// draw order, so each design gets its own name. "alpaca-red60-curls-glasses.png"
export function downloadFileName(styles) {
  const changed = LAYER_ORDER.filter((layer) => styles[layer] !== DEFAULT_STYLES[layer]).map(
    (layer) => styles[layer]
  );
  return `${["alpaca", ...changed].join("-")}.png`;
}
