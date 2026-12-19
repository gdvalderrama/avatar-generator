import { computed, reactive, ref } from "vue";
import { DEFAULT_STYLES, LAYER_ORDER, STYLES, layerUrl } from "../alpaca/layers.js";
import { formatLabel } from "../alpaca/labels.js";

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

  // Image URLs in draw order, bottom to top.
  const layerUrls = computed(() =>
    LAYER_ORDER.map((layer) => layerUrl(layer, alpaca[layer]))
  );

  const description = computed(() => {
    const parts = LAYER_ORDER.filter((layer) => alpaca[layer] !== "default").map(
      (layer) => `${formatLabel(layer)}: ${formatLabel(alpaca[layer])}`
    );
    return parts.length ? `Alpaca with ${parts.join(", ")}` : "Alpaca with default style";
  });

  return {
    alpaca,
    selectedLayer,
    selectLayer,
    setStyle,
    randomize,
    layerUrls,
    description,
  };
}
