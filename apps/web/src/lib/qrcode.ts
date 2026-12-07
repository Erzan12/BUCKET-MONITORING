/**
 * Self-contained TypeScript ISO/IEC 18004 QR Code SVG Encoder (Byte Mode, ECC Level L, Versions 1-6)
 * Zero external image/network calls — produces crisp, scannable SVG QR paths on client or server.
 */

interface VersionInfo {
  size: number;
  total: number;
  ec: number;
  blocks: number;
  align: number[];
}

const VERSION_TABLE: Array<VersionInfo | null> = [
  null,
  { size: 21, total: 26, ec: 7, blocks: 1, align: [] },
  { size: 25, total: 44, ec: 10, blocks: 1, align: [6, 18] },
  { size: 29, total: 70, ec: 15, blocks: 1, align: [6, 22] },
  { size: 33, total: 100, ec: 20, blocks: 1, align: [6, 26] },
  { size: 37, total: 134, ec: 26, blocks: 1, align: [6, 30] },
  { size: 41, total: 172, ec: 18, blocks: 2, align: [6, 34] },
];

const EXP = new Array<number>(512);
const LOG = new Array<number>(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let j = 255; j < 512; j++) {
    EXP[j] = EXP[j - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function polyMul(p: number[], q: number[]): number[] {
  const out = new Array<number>(p.length + q.length - 1).fill(0);
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      out[i + j] ^= gfMul(p[i], q[j]);
    }
  }
  return out;
}

function rsGeneratorPoly(degree: number): number[] {
  let g = [1];
  for (let i = 0; i < degree; i++) {
    g = polyMul(g, [1, EXP[i]]);
  }
  return g;
}

function rsRemainder(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen);
  const msg = [...data, ...new Array<number>(ecLen).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return msg.slice(data.length);
}

function toUtf8Bytes(str: string): number[] {
  return Array.from(new TextEncoder().encode(str));
}

function pickVersion(byteLen: number): VersionInfo {
  for (let v = 1; v <= 6; v++) {
    const info = VERSION_TABLE[v]!;
    const dataCap = info.total - info.ec * info.blocks;
    if (byteLen + 2 <= dataCap) return info;
  }
  return VERSION_TABLE[6]!;
}

function encodeCodewords(rawBytes: number[], vInfo: VersionInfo): number[] {
  const dataCap = vInfo.total - vInfo.ec * vInfo.blocks;
  const bytes = rawBytes.length > dataCap - 2 ? rawBytes.slice(0, dataCap - 2) : rawBytes;

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0x4, 4); // Byte mode
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = dataCap * 8;
  pushBits(0, Math.min(4, maxBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes: number[] = [];
  for (let b = 0; b < bits.length; b += 8) {
    let byteVal = 0;
    for (let k = 0; k < 8; k++) byteVal = (byteVal << 1) | bits[b + k];
    dataBytes.push(byteVal);
  }

  let padToggle = true;
  while (dataBytes.length < dataCap) {
    dataBytes.push(padToggle ? 0xec : 0x11);
    padToggle = !padToggle;
  }

  if (vInfo.blocks === 1) {
    return [...dataBytes, ...rsRemainder(dataBytes, vInfo.ec)];
  }

  const blockSize = dataCap / vInfo.blocks;
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  for (let blk = 0; blk < vInfo.blocks; blk++) {
    const slice = dataBytes.slice(blk * blockSize, (blk + 1) * blockSize);
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, vInfo.ec));
  }

  const finalCodewords: number[] = [];
  for (let idx = 0; idx < blockSize; idx++) {
    for (let db = 0; db < vInfo.blocks; db++) finalCodewords.push(dataBlocks[db][idx]);
  }
  for (let eIdx = 0; eIdx < vInfo.ec; eIdx++) {
    for (let eb = 0; eb < vInfo.blocks; eb++) finalCodewords.push(ecBlocks[eb][eIdx]);
  }
  return finalCodewords;
}

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = toUtf8Bytes(text || 'FLEETBUCKET');
  const vInfo = pickVersion(bytes.length);
  const size = vInfo.size;

  const modules: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const isFunc: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const setFunc = (row: number, col: number, dark: boolean) => {
    if (row < 0 || row >= size || col < 0 || col >= size) return;
    modules[row][col] = dark;
    isFunc[row][col] = true;
  };

  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const rr = top + dr;
        const cc = left + dc;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onRing = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(rr, cc, inOuter && (onRing || inCore));
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  for (const ar of vInfo.align) {
    for (const ac of vInfo.align) {
      if ((ar === 6 && ac === 6) || (ar === 6 && ac === size - 7) || (ar === size - 7 && ac === 6)) {
        continue;
      }
      for (let adr = -2; adr <= 2; adr++) {
        for (let adc = -2; adc <= 2; adc++) {
          const dist = Math.max(Math.abs(adr), Math.abs(adc));
          setFunc(ar + adr, ac + adc, dist !== 1);
        }
      }
    }
  }

  for (let f = 0; f <= 8; f++) {
    if (f !== 6) {
      setFunc(8, f, false);
      setFunc(f, 8, false);
    }
  }
  for (let f2 = 0; f2 < 8; f2++) {
    setFunc(8, size - 1 - f2, false);
    setFunc(size - 1 - f2, 8, false);
  }
  setFunc(size - 8, 8, true);

  const codewords = encodeCodewords(bytes, vInfo);
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      const row = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const col = right - j;
        if (!isFunc[row][col]) {
          let dark = false;
          if (bitIdx < totalBits) {
            dark = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
            bitIdx++;
          }
          if ((row + col) % 2 === 0) dark = !dark;
          modules[row][col] = dark;
        }
      }
    }
    upward = !upward;
  }

  const formatBits = 0x77c4; // ECC Level L + Mask 0
  const getFormatBit = (idx: number) => ((formatBits >>> idx) & 1) === 1;

  for (let k = 0; k <= 5; k++) setFunc(8, k, getFormatBit(14 - k));
  setFunc(8, 7, getFormatBit(8));
  setFunc(8, 8, getFormatBit(7));
  setFunc(7, 8, getFormatBit(6));
  for (let k2 = 9; k2 < 15; k2++) setFunc(14 - k2, 8, getFormatBit(14 - k2));
  for (let k3 = 0; k3 < 8; k3++) setFunc(8, size - 1 - k3, getFormatBit(k3));
  for (let k4 = 8; k4 < 15; k4++) setFunc(size - 15 + k4, 8, getFormatBit(k4));
  setFunc(size - 8, 8, true);

  return modules;
}

export function buildQrSvgData(text: string, margin = 2): { viewSize: number; pathData: string } {
  const matrix = generateQrMatrix(text);
  const n = matrix.length;
  const viewSize = n + margin * 2;
  const parts: string[] = [];

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        parts.push(`M${c + margin},${r + margin}h1v1h-1z`);
      }
    }
  }
  return { viewSize, pathData: parts.join('') };
}
