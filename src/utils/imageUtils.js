// Client-side photo compression for Paper Station captures.
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawScaled(img, maxWidth, quality) {
  const w0 = img.naturalWidth || img.width;
  const h0 = img.naturalHeight || img.height;
  const scale = Math.min(1, maxWidth / w0);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w0 * scale);
  canvas.height = Math.round(h0 * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}

export async function compressImage(file, { maxWidth = 1024, quality = 0.8 } = {}) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    return drawScaled(img, maxWidth, quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function resizeDataUrl(dataUrl, maxWidth = 512, quality = 0.7) {
  const img = await loadImage(dataUrl);
  return drawScaled(img, maxWidth, quality);
}

export const dataUrlToBase64 = (d) => d.split(',')[1] || '';
