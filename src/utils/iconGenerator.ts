/**
 * Browser-side Logo & App Icon Generator
 * Resizes user-uploaded image files (PNG, JPG, SVG, WebP) into:
 * 1. Apple iOS AppIcon.appiconset (18 sizes, strict 24-bit RGB PNG with NO alpha channel per ITMS-90717)
 * 2. Android mipmap-* launcher icons + adaptive foreground PNG
 * 3. Procore & Autodesk APS Marketplace high-res PNG assets (64px, 256px, 512px)
 */

export interface GeneratedIconAsset {
  path: string;
  bytes: Uint8Array;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c;
  }
  return table;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i++) {
    chunk[4 + i] = type.charCodeAt(i);
  }
  chunk.set(data, 8);
  const crc = crc32(chunk.subarray(4, 8 + data.length));
  view.setUint32(8 + data.length, crc, false);
  return chunk;
}

async function deflateBytes(input: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream !== 'undefined') {
    const cs = new CompressionStream('deflate');
    const writer = cs.writable.getWriter();
    writer.write(new Uint8Array(input));
    writer.close();
    const out = await new Response(cs.readable).arrayBuffer();
    return new Uint8Array(out);
  }
  // Fallback: uncompressed zlib blocks (valid per RFC 1950/1951)
  const blocks: Uint8Array[] = [];
  blocks.push(new Uint8Array([0x78, 0x01])); // zlib header
  let offset = 0;
  let adlerA = 1;
  let adlerB = 0;
  for (let i = 0; i < input.length; i++) {
    adlerA = (adlerA + input[i]) % 65521;
    adlerB = (adlerB + adlerA) % 65521;
  }
  while (offset < input.length || offset === 0) {
    const len = Math.min(65535, input.length - offset);
    const isLast = offset + len >= input.length ? 1 : 0;
    const header = new Uint8Array(5);
    header[0] = isLast;
    header[1] = len & 0xff;
    header[2] = (len >>> 8) & 0xff;
    const nlen = ~len & 0xffff;
    header[3] = nlen & 0xff;
    header[4] = (nlen >>> 8) & 0xff;
    blocks.push(header);
    if (len > 0) {
      blocks.push(input.subarray(offset, offset + len));
    }
    offset += len;
    if (offset >= input.length) break;
  }
  const adler = new Uint8Array(4);
  const adlerView = new DataView(adler.buffer);
  adlerView.setUint32(0, ((adlerB << 16) | adlerA) >>> 0, false);
  blocks.push(adler);

  const totalLen = blocks.reduce((acc, b) => acc + b.length, 0);
  const result = new Uint8Array(totalLen);
  let pos = 0;
  for (const b of blocks) {
    result.set(b, pos);
    pos += b.length;
  }
  return result;
}

/**
 * Encodes an HTMLCanvasElement as a strict 24-bit RGB PNG (Color Type 2, ZERO alpha channel).
 * Prevents Apple App Store Connect ITMS-90717 errors.
 */
async function canvasToRgbPng(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get 2D canvas context');

  const rgba = ctx.getImageData(0, 0, width, height).data;
  const stride = 1 + width * 3;
  const raw = new Uint8Array(stride * height);

  for (let y = 0; y < height; y++) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // Filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4;
      const dst = rowStart + 1 + x * 3;
      raw[dst] = rgba[src];
      raw[dst + 1] = rgba[src + 1];
      raw[dst + 2] = rgba[src + 2];
    }
  }

  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, width, false);
  ihdrView.setUint32(4, height, false);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // Color type 2 = RGB (no alpha channel)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = await deflateBytes(raw);
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = makePngChunk('IHDR', ihdr);
  const idatChunk = makePngChunk('IDAT', compressed);
  const iendChunk = makePngChunk('IEND', new Uint8Array(0));

  const out = new Uint8Array(sig.length + ihdrChunk.length + idatChunk.length + iendChunk.length);
  let pos = 0;
  for (const part of [sig, ihdrChunk, idatChunk, iendChunk]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

async function canvasToRgbaPng(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode PNG'))), 'image/png');
  });
  return new Uint8Array(await blob.arrayBuffer());
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read logo file'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('FileReader error'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode logo image'));
    img.src = src;
  });
}

export async function renderResizedPng(
  logoDataUrl: string,
  size: number,
  options: {
    opaque?: boolean;
    backgroundColor?: string;
    paddingRatio?: number;
    circular?: boolean;
  } = {}
): Promise<Uint8Array> {
  const {
    opaque = false,
    backgroundColor = '#FFFFFF',
    paddingRatio = 0.08,
    circular = false,
  } = options;

  const img = await loadImage(logoDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (circular) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
  }

  if (opaque) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.clearRect(0, 0, size, size);
  }

  // Fit image preserving aspect ratio inside padded bounds
  const pad = Math.round(size * paddingRatio);
  const maxBox = size - pad * 2;
  const scale = Math.min(maxBox / img.width, maxBox / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const dx = (size - drawW) / 2;
  const dy = (size - drawH) / 2;

  ctx.drawImage(img, dx, dy, drawW, drawH);

  return opaque ? canvasToRgbPng(canvas) : canvasToRgbaPng(canvas);
}

const IOS_ICON_SPECS = [
  { name: 'AppIcon-20.png', px: 20 },
  { name: 'AppIcon-20@2x.png', px: 40 },
  { name: 'AppIcon-20@2x-ipad.png', px: 40 },
  { name: 'AppIcon-20@3x.png', px: 60 },
  { name: 'AppIcon-29.png', px: 29 },
  { name: 'AppIcon-29@2x.png', px: 58 },
  { name: 'AppIcon-29@2x-ipad.png', px: 58 },
  { name: 'AppIcon-29@3x.png', px: 87 },
  { name: 'AppIcon-40.png', px: 40 },
  { name: 'AppIcon-40@2x.png', px: 80 },
  { name: 'AppIcon-40@2x-ipad.png', px: 80 },
  { name: 'AppIcon-40@3x.png', px: 120 },
  { name: 'AppIcon-60@2x.png', px: 120 },
  { name: 'AppIcon-60@3x.png', px: 180 },
  { name: 'AppIcon-76.png', px: 76 },
  { name: 'AppIcon-76@2x.png', px: 152 },
  { name: 'AppIcon-83.5@2x.png', px: 167 },
  { name: 'AppIcon-1024.png', px: 1024 },
];

const ANDROID_MIPMAP_SPECS = [
  { folder: 'mipmap-mdpi', px: 48 },
  { folder: 'mipmap-hdpi', px: 72 },
  { folder: 'mipmap-xhdpi', px: 96 },
  { folder: 'mipmap-xxhdpi', px: 144 },
  { folder: 'mipmap-xxxhdpi', px: 192 },
];

export async function generatePlatformIcons(
  platform: 'android' | 'ios' | 'procore' | 'aps' | 'all',
  logoDataUrl: string,
  backgroundColor = '#FFFFFF'
): Promise<GeneratedIconAsset[]> {
  const assets: GeneratedIconAsset[] = [];

  if (platform === 'ios' || platform === 'all') {
    const prefix = platform === 'all' ? 'ios/' : '';
    for (const spec of IOS_ICON_SPECS) {
      const bytes = await renderResizedPng(logoDataUrl, spec.px, {
        opaque: true,
        backgroundColor,
        paddingRatio: 0.08,
      });
      assets.push({
        path: `${prefix}Assets.xcassets/AppIcon.appiconset/${spec.name}`,
        bytes,
      });
    }

    for (const launchSpec of [
      { name: 'LaunchLogo.png', px: 120 },
      { name: 'LaunchLogo@2x.png', px: 240 },
      { name: 'LaunchLogo@3x.png', px: 360 },
    ]) {
      const launchBytes = await renderResizedPng(logoDataUrl, launchSpec.px, {
        opaque: false,
        paddingRatio: 0.06,
      });
      assets.push({
        path: `${prefix}Assets.xcassets/LaunchLogo.imageset/${launchSpec.name}`,
        bytes: launchBytes,
      });
    }
  }

  if (platform === 'android' || platform === 'all') {
    const prefix = platform === 'all' ? 'android/' : '';
    for (const spec of ANDROID_MIPMAP_SPECS) {
      const squareBytes = await renderResizedPng(logoDataUrl, spec.px, {
        opaque: true,
        backgroundColor,
        paddingRatio: 0.12,
      });
      const roundBytes = await renderResizedPng(logoDataUrl, spec.px, {
        opaque: true,
        backgroundColor,
        paddingRatio: 0.14,
        circular: true,
      });
      assets.push({
        path: `${prefix}app/src/main/res/${spec.folder}/ic_launcher.png`,
        bytes: squareBytes,
      });
      assets.push({
        path: `${prefix}app/src/main/res/${spec.folder}/ic_launcher_round.png`,
        bytes: roundBytes,
      });
    }
    const adaptiveFg = await renderResizedPng(logoDataUrl, 432, {
      opaque: false,
      paddingRatio: 0.22,
    });
    assets.push({
      path: `${prefix}app/src/main/res/drawable-nodpi/ic_launcher_foreground_img.png`,
      bytes: adaptiveFg,
    });
  }

  if (platform === 'procore' || platform === 'all') {
    const prefix = platform === 'all' ? 'procore/' : '';
    assets.push({
      path: `${prefix}assets/procore-app-icon-64.png`,
      bytes: await renderResizedPng(logoDataUrl, 64, { opaque: false, paddingRatio: 0.06 }),
    });
    assets.push({
      path: `${prefix}assets/procore-app-icon-256.png`,
      bytes: await renderResizedPng(logoDataUrl, 256, { opaque: false, paddingRatio: 0.06 }),
    });
    assets.push({
      path: `${prefix}assets/procore-app-icon-512.png`,
      bytes: await renderResizedPng(logoDataUrl, 512, { opaque: false, paddingRatio: 0.06 }),
    });
  }

  if (platform === 'aps' || platform === 'all') {
    const prefix = platform === 'all' ? 'aps/' : '';
    assets.push({
      path: `${prefix}assets/aps-app-icon-256.png`,
      bytes: await renderResizedPng(logoDataUrl, 256, { opaque: false, paddingRatio: 0.06 }),
    });
    assets.push({
      path: `${prefix}assets/aps-app-icon-512.png`,
      bytes: await renderResizedPng(logoDataUrl, 512, { opaque: false, paddingRatio: 0.06 }),
    });
  }

  return assets;
}
