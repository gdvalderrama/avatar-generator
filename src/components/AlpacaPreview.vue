<template>
  <div class="alpaca-canvas relative-position" role="img" :aria-label="description">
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
  description: { type: String, required: true },
});
</script>

<style scoped>
.alpaca-canvas {
  width: 100%;
  max-width: 500px;
  aspect-ratio: 1;
  margin: 0 auto;
}

.alpaca-layer {
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
