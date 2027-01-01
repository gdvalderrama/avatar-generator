<template>
  <div class="row text-center q-pa-md">
    <div ref="previewColumn" class="col-12 col-md-6 preview-col">
      <div class="q-py-sm q-gutter-sm">
        <q-btn
          ref="randomizeButton"
          :icon="showIcons ? matShuffle : undefined"
          @click="randomize"
          label="Randomize"
          color="secondary"
          no-caps
          padding="sm"
          aria-label="Randomize alpaca"
        />
        <q-btn
          ref="resetButton"
          :icon="showIcons ? matRestartAlt : undefined"
          @click="reset"
          label="Reset"
          color="secondary"
          no-caps
          padding="sm"
          aria-label="Reset alpaca to default"
        />
        <q-btn
          :icon="showIcons ? matDownload : undefined"
          @click="download"
          label="Download"
          color="secondary"
          no-caps
          padding="sm"
          aria-label="Download alpaca as image"
          :loading="downloading"
        />
        <q-btn
          :icon="showIcons ? (shareLink.canShare ? matShare : matLink) : undefined"
          @click="shareLink.share"
          :label="shareLink.canShare ? 'Share' : 'Copy link'"
          color="secondary"
          no-caps
          padding="sm"
          :aria-label="shareLink.canShare ? 'Share link to this alpaca' : 'Copy link to this alpaca'"
        />
      </div>

      <p v-if="downloadError" class="error-text" role="alert">
        {{ downloadError }}
      </p>
      <p v-if="shareLink.error.value" class="error-text" role="alert">
        {{ shareLink.error.value }}
      </p>
      <p class="share-message" role="status">{{ shareLink.message.value }}</p>
      <p class="undo-line" role="status">
        <template v-if="lastAction">
          {{ lastAction === "randomize" ? "Randomized." : "Reset to default." }}
          <q-btn
            outline
            dense
            no-caps
            padding="xs sm"
            class="q-ml-sm"
            :icon="matUndo"
            label="Undo"
            @click="onUndo"
          />
        </template>
      </p>

      <AlpacaPreview class="main-preview" :urls="previewUrls" :description="previewDescription" />

      <!-- On phones the element buttons stay in view with the preview, so
           switching element does not need a scroll back to the top. -->
      <LayerPicker
        v-if="narrow"
        class="q-mt-xs"
        dense
        :layers="pickerLayers"
        :selected="selectedLayer"
        @select="selectLayerFromStickyPicker"
      />
    </div>

    <div class="col-12 col-md-6 q-mt-md-none q-mt-md">
      <template v-if="!narrow">
        <h2 class="text-h6 q-mb-sm">Element</h2>
        <LayerPicker :layers="pickerLayers" :selected="selectedLayer" @select="selectLayer" />
      </template>

      <h2 ref="styleHeading" class="text-h6 q-mb-sm" :class="{ 'q-mt-md': !narrow }">Style</h2>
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
            <span class="q-mt-xs style-label">{{ formatStyleName(selectedLayer, style) }}</span>
          </div>
        </q-btn>
      </div>

      <h2 class="text-h6 q-mt-md q-mb-sm">Your image</h2>
      <p class="q-mb-sm">
        Add a PNG with a transparent background to put on top of the alpaca.
        It stays in your browser and is not saved in the link.
      </p>
      <input
        ref="fileInput"
        type="file"
        class="hidden"
        :accept="ACCEPTED_TYPES.join(',')"
        @change="onFileChosen"
      />
      <div class="q-gutter-sm">
        <q-btn
          no-caps
          :icon="matAddPhotoAlternate"
          :label="customLayer.url.value ? 'Replace image' : 'Add image'"
          color="primary"
          @click="fileInput.click()"
        />
        <q-btn
          v-if="customLayer.url.value"
          no-caps
          outline
          :icon="matDelete"
          label="Remove image"
          @click="customLayer.clear()"
        />
      </div>
      <p v-if="customLayer.name.value" class="q-mt-sm file-name">
        Using {{ customLayer.name.value }}
      </p>
      <p v-if="customLayer.error.value" class="error-text q-mt-sm" role="alert">
        {{ customLayer.error.value }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref } from "vue";
import { useQuasar } from "quasar";
import {
  matAddPhotoAlternate,
  matDelete,
  matDownload,
  matLink,
  matRestartAlt,
  matShare,
  matShuffle,
  matUndo,
} from "@quasar/extras/material-icons";
import AlpacaPreview from "./AlpacaPreview.vue";
import LayerPicker from "./LayerPicker.vue";
import { PICKER_ORDER, STYLES } from "../alpaca/layers.js";
import { downloadFileName, formatLayerName, formatStyleName } from "../alpaca/labels.js";
import { mergeLayers, saveBlob } from "../alpaca/merge.js";
import { useAlpaca } from "../composables/useAlpaca.js";
import { ACCEPTED_TYPES, useCustomLayer } from "../composables/useCustomLayer.js";
import { useShareLink } from "../composables/useShareLink.js";

const {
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
} = useAlpaca({ syncUrl: true });

const randomizeButton = ref(null);
const resetButton = ref(null);

// The Undo button goes away after the last undo. Put keyboard focus on
// the button of the undone action so it is not lost.
async function onUndo() {
  const undone = lastAction.value;
  undo();
  if (lastAction.value) return;
  await nextTick();
  const target = undone === "reset" ? resetButton : randomizeButton;
  target.value?.$el.focus();
}

const customLayer = useCustomLayer();
const shareLink = useShareLink();
const fileInput = ref(null);

async function onFileChosen(event) {
  await customLayer.set(event.target.files?.[0]);
  // Clear the input so choosing the same file again still fires change.
  event.target.value = "";
}

// The user's image goes on top of the alpaca layers.
const previewUrls = computed(() =>
  customLayer.url.value ? [...layerUrls.value, customLayer.url.value] : layerUrls.value
);
const previewDescription = computed(() =>
  customLayer.url.value ? `${description.value}, plus your image` : description.value
);

const $q = useQuasar();
// Icons make the three action buttons too wide for one row on phones.
const showIcons = computed(() => $q.screen.gt.xs);
// Below Quasar's md breakpoint the picker sits under the sticky preview
// (see the media query in the styles).
const narrow = computed(() => $q.screen.lt.md);

const previewColumn = ref(null);
const styleHeading = ref(null);

// After a scroll down the style list, a new element would open in the
// middle of its list. Scroll back so the list starts just under the
// sticky preview.
function selectLayerFromStickyPicker(layer) {
  selectLayer(layer);
  const listTop =
    styleHeading.value.getBoundingClientRect().top + window.scrollY - previewColumn.value.offsetHeight;
  if (window.scrollY > listTop) window.scrollTo({ top: listTop });
}

// A layer with a single style has nothing to choose, so it gets no button.
const pickerLayers = PICKER_ORDER.filter((layer) => STYLES[layer].length > 1);

const downloading = ref(false);
const downloadError = ref("");

async function download() {
  if (downloading.value) return;
  downloading.value = true;
  downloadError.value = "";
  try {
    saveBlob(await mergeLayers(previewUrls.value), downloadFileName(alpaca));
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

/* On narrow screens the picker sits below the preview. Keep the preview
   in view while scrolling through styles, and make it small enough to
   leave room for the buttons. Quasar's md breakpoint starts at 1024px. */
@media (max-width: 1023.98px) {
  .preview-col {
    position: sticky;
    top: 0;
    z-index: 1;
    padding-bottom: 8px;
    background: var(--page-background, #fff);
  }

  .main-preview {
    max-width: min(500px, 25vh);
  }
}

.error-text {
  color: var(--error-text);
}

/* Always in the page (not display: none), so screen readers announce
   new text in it. It takes no room while empty. */
.share-message {
  margin: 0;
}

.share-message:not(:empty) {
  margin-bottom: 8px;
}

.undo-line {
  margin: 0 0 8px;
}

.undo-line:empty {
  margin: 0;
}

.file-name {
  /* File names often have no spaces; let them wrap instead of
     widening the page on phones. */
  overflow-wrap: anywhere;
}

.style-btn {
  width: 96px;
}

.style-label {
  /* Room for two lines, so a long name such as "Dark blue 30" does
     not make its button taller than the others. */
  line-height: 1.25;
  min-height: 2.5em;
  display: flex;
  align-items: center;
}

.style-thumb {
  width: 64px;
  border-radius: 4px;
  overflow: hidden;
}
</style>
