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
