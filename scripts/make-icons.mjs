// Generates the PNG app icons in public/icons from public/logo.svg (run: node scripts/make-icons.mjs).
// The deploy workflow runs this before every build, so the icons always match the logo.
import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'node:fs';

const logo = readFileSync('public/logo.svg', 'utf8');
// Maskable icon: square plate with no rounded corners, art scaled into the safe zone.
const maskable = logo
  .replace(/<rect id="plate"([^>]*?) rx="\d+"/, '<rect id="plate"$1')
  .replace('<g id="art">', '<g id="art" transform="translate(256 256) scale(0.78) translate(-256 -256)">');

mkdirSync('public/icons', { recursive: true });
await sharp(Buffer.from(logo)).resize(512).png().toFile('public/icons/icon-512.png');
await sharp(Buffer.from(logo)).resize(192).png().toFile('public/icons/icon-192.png');
await sharp(Buffer.from(maskable)).resize(512).png().toFile('public/icons/icon-maskable-512.png');
console.log('icons written');
