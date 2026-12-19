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

      <div
        class="alpaca-canvas relative-position"
        role="img"
        :aria-label="alpacaDescription"
      >
        <img
          class="absolute alpaca-layer"
          style="left: 0; top: 0"
          v-for="(value, choice) in alpaca"
          :key="choice"
          :src="layerUrl(choice, value)"
          alt=""
        />
      </div>
    </div>

    <div class="col-12 col-md-6 q-mt-md-none q-mt-xl">
      <h2 class="text-h6 q-mb-sm">Element</h2>
      <div role="group" aria-label="Select element">
        <q-btn
          v-for="(value, choice) in configuration"
          :key="choice"
          @click="showStyles(choice)"
          :label="formatLabel(choice)"
          :color="choice === selectedChoiceName ? 'primary' : undefined"
          :aria-pressed="choice === selectedChoiceName"
          class="q-ma-xs"
        />
      </div>

      <h2 class="text-h6 q-mt-md q-mb-sm">Style</h2>
      <div role="group" :aria-label="`Select style for ${formatLabel(selectedChoiceName)}`">
        <q-btn
          v-for="style in configuration[selectedChoiceName]"
          :key="style"
          @click="setStyle(style)"
          :label="formatLabel(style)"
          :color="alpaca[selectedChoiceName] === style ? 'primary' : undefined"
          :aria-pressed="alpaca[selectedChoiceName] === style"
          class="q-ma-xs"
        />
      </div>
    </div>
  </div>
</template>

<script>
import mergeImages from "merge-images";
import {
  DEFAULT_STYLES,
  LAYER_ORDER,
  PICKER_ORDER,
  STYLES,
  layerUrl,
} from "../alpaca/layers.js";

export default {
  name: "AlpacaBuilder",

  data() {
    const configuration = Object.fromEntries(
      PICKER_ORDER.map((layer) => [layer, STYLES[layer]])
    );
    const alpaca = Object.fromEntries(
      LAYER_ORDER.map((layer) => [layer, DEFAULT_STYLES[layer]])
    );

    return {
      configuration,
      alpaca,
      selectedChoiceName: "backgrounds",
      downloading: false,
      downloadError: "",
    };
  },

  computed: {
    alpacaDescription() {
      const parts = Object.entries(this.alpaca)
        .filter(([, value]) => value !== "default")
        .map(([choice, value]) => `${this.formatLabel(choice)}: ${this.formatLabel(value)}`);
      return parts.length ? `Alpaca with ${parts.join(", ")}` : "Alpaca with default style";
    },
  },

  methods: {
    layerUrl,
    formatLabel(name) {
      return name.replace(/-/g, " ");
    },
    showStyles(choice) {
      this.selectedChoiceName = choice;
    },
    setStyle(style) {
      this.alpaca[this.selectedChoiceName] = style;
    },
    randomize() {
      for (const key in this.configuration) {
        this.alpaca[key] = this.configuration[key][
          Math.floor(Math.random() * this.configuration[key].length)
        ];
      }
    },
    async download() {
      if (this.downloading) return;
      this.downloading = true;
      this.downloadError = "";
      const imageLayers = Object.entries(this.alpaca).map(
        ([choice, value]) => layerUrl(choice, value)
      );
      try {
        const b64 = await mergeImages(imageLayers);
        const a = document.createElement("a");
        a.href = b64;
        a.download = "Alpaca.png";
        a.click();
      } catch (error) {
        console.error(error);
        this.downloadError = "Could not create the image. Please try again.";
      } finally {
        this.downloading = false;
      }
    },
  },
};
</script>

<style scoped>
.alpaca-canvas {
  width: 100%;
  max-width: 500px;
  aspect-ratio: 1;
  margin: 0 auto;
}

.alpaca-layer {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
