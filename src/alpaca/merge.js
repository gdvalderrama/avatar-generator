// Position and size that fit a w x h image inside a size x size square,
// centered, keeping its aspect ratio (the same as CSS object-fit: contain).
export function containRect(width, height, size) {
  const scale = Math.min(size / width, size / height);
  const drawWidth = width * scale;
  const drawHeight = height * scale;
  return [(size - drawWidth) / 2, (size - drawHeight) / 2, drawWidth, drawHeight];
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load image: ${src}`));
    image.src = src;
  });
}

// Draws the images on top of each other, first one at the bottom, and
// returns the result as a PNG blob.
export async function mergeLayers(sources, size = 720) {
  const images = await Promise.all(sources.map(loadImage));
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  for (const image of images) {
    context.drawImage(image, ...containRect(image.naturalWidth, image.naturalHeight, size));
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not export the canvas"))),
      "image/png"
    );
  });
}

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  // Some browsers start the download after click() returns, so free the
  // URL later rather than at once.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
