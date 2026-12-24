<template>
  <div
    class="alpaca-canvas relative-position"
    :role="description ? 'img' : undefined"
    :aria-label="description || undefined"
    :aria-hidden="description ? undefined : 'true'"
  >
    <img
      v-for="(url, index) in urls"
      :key="index"
      class="absolute alpaca-layer"
      :src="url"
      alt=""
    />
  </div>
</template>

<script setup>
defineProps({
  urls: { type: Array, required: true },
  // Leave empty for a decorative preview that screen readers skip.
  description: { type: String, default: "" },
});
</script>

<style scoped>
.alpaca-canvas {
  width: 100%;
  aspect-ratio: 1;
}

.alpaca-layer {
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
