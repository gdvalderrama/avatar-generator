import { computed, reactive, ref, watch } from "vue";
import { DEFAULT_STYLES, LAYER_ORDER, STYLES, layerUrl } from "../alpaca/layers.js";
import { decodeStyles, encodeStyles } from "../alpaca/urlState.js";
import { formatLayerName, formatStyleName } from "../alpaca/labels.js";

const MAX_UNDO = 20;

// With syncUrl, the styles load from the page URL and every change
// updates it, so a reload keeps the alpaca and the link shares it.
export function useAlpaca({ random = Math.random, syncUrl = false } = {}) {
  const alpaca = reactive({ ...DEFAULT_STYLES });
  const selectedLayer = ref(LAYER_ORDER[0]);

  function selectLayer(layer) {
    selectedLayer.value = layer;
  }

  // Designs from before each Randomize or Reset, newest last, so one tap
  // does not lose a design for good. Choosing a style by hand clears it:
  // an undo would then also throw away that choice.
  const undoStack = ref([]);
  const lastAction = computed(() => undoStack.value.at(-1)?.action ?? null);

  function sameAsCurrent(styles) {
    return LAYER_ORDER.every((layer) => alpaca[layer] === styles[layer]);
  }

  // Applies a whole-design change and remembers the design before it.
  function replaceDesign(action, styles) {
    if (sameAsCurrent(styles)) return;
    undoStack.value = [...undoStack.value, { action, styles: { ...alpaca } }].slice(-MAX_UNDO);
    Object.assign(alpaca, styles);
  }

  function undo() {
    const last = undoStack.value.at(-1);
    if (!last) return;
    undoStack.value = undoStack.value.slice(0, -1);
    Object.assign(alpaca, last.styles);
  }

  function setStyle(style) {
    if (alpaca[selectedLayer.value] === style) return;
    undoStack.value = [];
    alpaca[selectedLayer.value] = style;
  }

  function randomize() {
    const styles = {};
    for (const layer of LAYER_ORDER) {
      const options = STYLES[layer];
      styles[layer] = options[Math.floor(random() * options.length)];
    }
    replaceDesign("randomize", styles);
  }

  function reset() {
    replaceDesign("reset", DEFAULT_STYLES);
  }

  // Image URLs in draw order, bottom to top. Pass overrides to get the
  // URLs for a variation, such as one style button's preview.
  function urlsFor(overrides = {}) {
    return LAYER_ORDER.map((layer) => layerUrl(layer, overrides[layer] ?? alpaca[layer]));
  }

  const layerUrls = computed(() => urlsFor());

  const description = computed(() => {
    // Same rule as the URL and the file name: only styles that differ from
    // the default. The background default is "blue50", not "default".
    const parts = LAYER_ORDER.filter((layer) => alpaca[layer] !== DEFAULT_STYLES[layer]).map(
      (layer) => `${formatLayerName(layer).toLowerCase()}: ${formatStyleName(layer, alpaca[layer]).toLowerCase()}`
    );
    return parts.length ? `Alpaca with ${parts.join(", ")}` : "Alpaca with default style";
  });

  if (syncUrl) {
    Object.assign(alpaca, decodeStyles(window.location.search));
    watch(alpaca, () => {
      const query = encodeStyles(alpaca);
      const { pathname, hash } = window.location;
      window.history.replaceState(null, "", `${pathname}${query ? `?${query}` : ""}${hash}`);
    });
  }

  return {
    alpaca,
    selectedLayer,
    selectLayer,
    setStyle,
    randomize,
    reset,
    undo,
    lastAction,
    urlsFor,
    layerUrls,
    description,
  };
}
