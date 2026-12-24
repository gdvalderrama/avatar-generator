import { DEFAULT_STYLES, LAYER_ORDER, STYLES } from "./layers.js";

// Only styles that differ from the default go in the query, so the
// default alpaca keeps a clean URL.
export function encodeStyles(styles) {
  const params = new URLSearchParams();
  for (const layer of LAYER_ORDER) {
    if (styles[layer] !== DEFAULT_STYLES[layer]) params.set(layer, styles[layer]);
  }
  return params.toString();
}

// Reads styles from a query string and drops unknown layers or styles,
// so a broken or old link still opens a valid alpaca.
export function decodeStyles(search) {
  const params = new URLSearchParams(search);
  const styles = {};
  for (const layer of LAYER_ORDER) {
    const style = params.get(layer);
    if (style && STYLES[layer].includes(style)) styles[layer] = style;
  }
  return styles;
}
