import { computed, reactive, ref } from "vue";
import { DEFAULT_STYLES, LAYER_ORDER, STYLES, layerUrl } from "../alpaca/layers.js";
import { formatLayerName, formatStyleName } from "../alpaca/labels.js";

export function useAlpaca({ random = Math.random } = {}) {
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
    const parts = LAYER_ORDER.filter((layer) => alpaca[layer] !== "default").map(
      (layer) => `${formatLayerName(layer).toLowerCase()}: ${formatStyleName(layer, alpaca[layer]).toLowerCase()}`
    );
    return parts.length ? `Alpaca with ${parts.join(", ")}` : "Alpaca with default style";
  });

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
