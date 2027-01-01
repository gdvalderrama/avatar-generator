<template>
  <div role="group" aria-label="Select element">
    <q-btn
      v-for="layer in layers"
      :key="layer"
      no-caps
      :dense="dense"
      :padding="dense ? 'xs sm' : undefined"
      @click="emit('select', layer)"
      :label="formatLayerName(layer)"
      :color="layer === selected ? 'primary' : undefined"
      :aria-pressed="layer === selected"
      class="q-ma-xs"
    />
  </div>
</template>

<script setup>
import { formatLayerName } from "../alpaca/labels.js";

defineProps({
  layers: { type: Array, required: true },
  selected: { type: String, required: true },
  // Smaller buttons, for the sticky area on phones.
  dense: { type: Boolean, default: false },
});

const emit = defineEmits(["select"]);
</script>
