// One-off generator for the PNG app icons in public/icons (run: node scripts/make-icons.mjs)
import sharp from 'sharp';
const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#fbbf24"/>
<g transform="translate(256 256) scale(${pad}) translate(-256 -256)">
<circle cx="256" cy="256" r="190" fill="#fff8e7"/>
<path d="M150 360 L256 130 L362 360" fill="none" stroke="#0ea5e9" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M195 290 H317" stroke="#10b981" stroke-width="34" stroke-linecap="round"/>
<circle cx="256" cy="110" r="26" fill="#f59e0b"/>
</g></svg>`;
await sharp(Buffer.from(svg(1))).resize(512).png().toFile('public/icons/icon-512.png');
await sharp(Buffer.from(svg(1))).resize(192).png().toFile('public/icons/icon-192.png');
await sharp(Buffer.from(svg(0.78))).resize(512).png().toFile('public/icons/icon-maskable-512.png');
