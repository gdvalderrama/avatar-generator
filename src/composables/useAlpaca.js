import { computed, reactive, ref, watch } from "vue";
import { DEFAULT_STYLES, LAYER_ORDER, STYLES, layerUrl } from "../alpaca/layers.js";
import { decodeStyles, encodeStyles } from "../alpaca/urlState.js";
import { formatLayerName, formatStyleName } from "../alpaca/labels.js";

// With syncUrl, the styles load from the page URL and every change
// updates it, so a reload keeps the alpaca and the link shares it.
export function useAlpaca({ random = Math.random, syncUrl = false } = {}) {
  const alpaca = reactive({ ...DEFAULT_STYLES });
  const selectedLayer = ref(LAYER_ORDER[0]);

  function selectLayer(layer) {
    selectedLayer.value = layer;
  }

  function setStyle(style) {
    alpaca[selectedLayer.value] = style;
  }

  function randomize() {
    for (const layer of LAYER_ORDER) {
      const options = STYLES[layer];
      alpaca[layer] = options[Math.floor(random() * options.length)];
    }
  }

  function reset() {
    Object.assign(alpaca, DEFAULT_STYLES);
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
    urlsFor,
    layerUrls,
    description,
  };
}
