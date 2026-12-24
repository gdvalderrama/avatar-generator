import { onScopeDispose, ref } from "vue";
import { loadImage } from "../alpaca/merge.js";

export const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

// One image the user adds on top of the alpaca. It lives only in this
// tab as an object URL; it is not uploaded anywhere and not in the URL.
export function useCustomLayer({ load = loadImage } = {}) {
  const url = ref(null);
  const name = ref("");
  const error = ref("");

  function clear() {
    if (url.value) URL.revokeObjectURL(url.value);
    url.value = null;
    name.value = "";
  }

  async function set(file) {
    error.value = "";
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      error.value = "Choose a PNG, JPEG, WebP or GIF image.";
      return;
    }
    if (file.size > MAX_BYTES) {
      error.value = "Choose an image under 5 MB.";
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    try {
      await load(objectUrl);
    } catch {
      URL.revokeObjectURL(objectUrl);
      error.value = "Could not read that image. Try another file.";
      return;
    }
    clear();
    url.value = objectUrl;
    name.value = file.name;
  }

  onScopeDispose(clear);

  return { url, name, error, set, clear };
}
