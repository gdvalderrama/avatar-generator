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
          icon="restart_alt"
          @click="reset"
          label="Reset"
          color="secondary"
          aria-label="Reset alpaca to default"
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

      <AlpacaPreview class="main-preview" :urls="layerUrls" :description="description" />
    </div>

    <div class="col-12 col-md-6 q-mt-md-none q-mt-xl">
      <h2 class="text-h6 q-mb-sm">Element</h2>
      <div role="group" aria-label="Select element">
        <q-btn
          v-for="layer in pickerLayers"
          :key="layer"
          no-caps
          @click="selectLayer(layer)"
          :label="formatLayerName(layer)"
          :color="layer === selectedLayer ? 'primary' : undefined"
          :aria-pressed="layer === selectedLayer"
          class="q-ma-xs"
        />
      </div>

      <h2 class="text-h6 q-mt-md q-mb-sm">Style</h2>
      <div
        role="group"
        :aria-label="`Select style for ${formatLayerName(selectedLayer)}`"
        class="row justify-center"
      >
        <q-btn
          v-for="style in STYLES[selectedLayer]"
          :key="style"
          no-caps
          @click="setStyle(style)"
          :color="alpaca[selectedLayer] === style ? 'primary' : undefined"
          :aria-pressed="alpaca[selectedLayer] === style"
          class="q-ma-xs style-btn"
        >
          <div class="column items-center no-wrap">
            <AlpacaPreview
              class="style-thumb"
              :urls="urlsFor({ [selectedLayer]: style })"
            />
            <span class="q-mt-xs">{{ formatStyleName(selectedLayer, style) }}</span>
          </div>
        </q-btn>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import AlpacaPreview from "./AlpacaPreview.vue";
import { PICKER_ORDER, STYLES } from "../alpaca/layers.js";
import { formatLayerName, formatStyleName } from "../alpaca/labels.js";
import { mergeLayers, saveBlob } from "../alpaca/merge.js";
import { useAlpaca } from "../composables/useAlpaca.js";

const {
  alpaca,
  selectedLayer,
  selectLayer,
  setStyle,
  randomize,
  reset,
  urlsFor,
  layerUrls,
  description,
} = useAlpaca();

// A layer with a single style has nothing to choose, so it gets no button.
const pickerLayers = PICKER_ORDER.filter((layer) => STYLES[layer].length > 1);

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

<style scoped>
.main-preview {
  max-width: 500px;
  margin: 0 auto;
}

.style-btn {
  width: 96px;
}

.style-thumb {
  width: 64px;
  border-radius: 4px;
  overflow: hidden;
}
</style>
