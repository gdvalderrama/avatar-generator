<template>
  <div class="row text-center q-pa-md">
    <div class="col-12 col-md-6">
      <div class="q-pa-md q-gutter-sm">
        <q-btn
          icon="shuffle"
          @click="randomize"
          label="Randomize"
          color="secondary"
          aria-label="Randomize alpaca"
        />
        <q-btn
          icon="download"
          @click="download"
          label="Download"
          color="secondary"
          aria-label="Download alpaca as image"
          :loading="downloading"
        />
      </div>

      <p v-if="downloadError" class="text-negative" role="alert">
        {{ downloadError }}
      </p>

      <AlpacaPreview :urls="layerUrls" :description="description" />
    </div>

    <div class="col-12 col-md-6 q-mt-md-none q-mt-xl">
      <h2 class="text-h6 q-mb-sm">Element</h2>
      <div role="group" aria-label="Select element">
        <q-btn
          v-for="layer in PICKER_ORDER"
          :key="layer"
          @click="selectLayer(layer)"
          :label="formatLabel(layer)"
          :color="layer === selectedLayer ? 'primary' : undefined"
          :aria-pressed="layer === selectedLayer"
          class="q-ma-xs"
        />
      </div>

      <h2 class="text-h6 q-mt-md q-mb-sm">Style</h2>
      <div role="group" :aria-label="`Select style for ${formatLabel(selectedLayer)}`">
        <q-btn
          v-for="style in STYLES[selectedLayer]"
          :key="style"
          @click="setStyle(style)"
          :label="formatLabel(style)"
          :color="alpaca[selectedLayer] === style ? 'primary' : undefined"
          :aria-pressed="alpaca[selectedLayer] === style"
          class="q-ma-xs"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import AlpacaPreview from "./AlpacaPreview.vue";
import { PICKER_ORDER, STYLES } from "../alpaca/layers.js";
import { formatLabel } from "../alpaca/labels.js";
import { mergeLayers, saveBlob } from "../alpaca/merge.js";
import { useAlpaca } from "../composables/useAlpaca.js";

const { alpaca, selectedLayer, selectLayer, setStyle, randomize, layerUrls, description } =
  useAlpaca();

const downloading = ref(false);
const downloadError = ref("");

async function download() {
  if (downloading.value) return;
  downloading.value = true;
  downloadError.value = "";
  try {
    saveBlob(await mergeLayers(layerUrls.value), "Alpaca.png");
  } catch (error) {
    console.error(error);
    downloadError.value = "Could not create the image. Please try again.";
  } finally {
    downloading.value = false;
  }
}
</script>
