// Generate the local LinkedIn QR image (QR version 4, error correction L, mask 0).
// Run with: node generate-linkedin-qr.cjs
const fs = require('node:fs');
const path = require('node:path');
const url = 'https://www.linkedin.com/in/muhammadsaialifarooka/';
const bytes = [...Buffer.from(url, 'utf8')];
if (bytes.length > 78) throw new Error('URL exceeds version 4-L byte capacity');

const bits = [];
function append(value, count) {
  for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1);
}
append(4, 4);
append(bytes.length, 8);
bytes.forEach(byte => append(byte, 8));
append(0, Math.min(4, 640 - bits.length));
while (bits.length % 8) bits.push(0);
const data = [];
for (let i = 0; i < bits.length; i += 8) {
  data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
}
for (let i = 0; data.length < 80; i++) data.push(i % 2 ? 0x11 : 0xec);

function multiply(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}
const divisor = Array(20).fill(0);
divisor[19] = 1;
let root = 1;
for (let i = 0; i < 20; i++) {
  for (let j = 0; j < 20; j++) {
    divisor[j] = multiply(divisor[j], root) ^ (j + 1 < 20 ? divisor[j + 1] : 0);
  }
  root = multiply(root, 2);
}
const ecc = Array(20).fill(0);
for (const byte of data) {
  const factor = byte ^ ecc.shift();
  ecc.push(0);
  for (let i = 0; i < 20; i++) ecc[i] ^= multiply(divisor[i], factor);
}
const codewords = data.concat(ecc);
const size = 33;
const modules = Array.from({ length: size }, () => Array(size).fill(false));
const reserved = Array.from({ length: size }, () => Array(size).fill(false));
function set(x, y, dark) {
  if (x < 0 || y < 0 || x >= size || y >= size) return;
  modules[y][x] = Boolean(dark);
  reserved[y][x] = true;
}
for (let i = 0; i < size; i++) {
  set(6, i, i % 2 === 0);
  set(i, 6, i % 2 === 0);
}
for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const distance = Math.max(Math.abs(dx), Math.abs(dy));
    set(cx + dx, cy + dy, distance !== 2 && distance !== 4);
  }
}
for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
  set(26 + dx, 26 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
}
// Format information for L / mask 0, including its BCH check bits.
const format = 0x77c4;
const bit = i => ((format >>> i) & 1) !== 0;
for (let i = 0; i <= 5; i++) set(8, i, bit(i));
set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
set(8, size - 8, true);

let index = 0;
for (let right = size - 1; right >= 1; right -= 2) {
  if (right === 6) right = 5;
  const upward = ((right + 1) & 2) === 0;
  for (let row = 0; row < size; row++) {
    const y = upward ? size - 1 - row : row;
    for (let dx = 0; dx < 2; dx++) {
      const x = right - dx;
      if (reserved[y][x]) continue;
      const value = index < codewords.length * 8 && ((codewords[index >>> 3] >>> (7 - (index & 7))) & 1) !== 0;
      modules[y][x] = value !== ((x + y) % 2 === 0);
      index++;
    }
  }
}
let squares = '';
modules.forEach((row, y) => row.forEach((dark, x) => {
  if (dark) squares += `M${x + 4} ${y + 4}h1v1h-1z`;
}));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 41 41" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h41v41H0z"/><path fill="#102d2a" d="${squares}"/></svg>\n`;
fs.writeFileSync(path.join(__dirname, 'linkedin-qr.svg'), svg);
