export async function downloadPrebuiltApk(filename = 'sitefocus-webwrapper.apk'): Promise<void> {
  const urls = ['/api/apk-binary', '/api/download-apk', '/sitefocus.apk'];
  let lastError = 'Failed to download APK';

  for (const url of urls) {
    try {
      const res = await fetch(url, { credentials: 'include' });
      if (!res.ok) {
        lastError = `Server returned HTTP ${res.status}`;
        continue;
      }

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) {
        lastError = 'Download was intercepted by an HTML response instead of the APK binary.';
        continue;
      }

      const buffer = await res.arrayBuffer();
      if (buffer.byteLength < 500_000) {
        lastError = `Downloaded file is too small (${Math.round(buffer.byteLength / 1024)} KB) to be a valid Android APK.`;
        continue;
      }

      // Verify standard ZIP/APK magic bytes ("PK" -> 0x50, 0x4B)
      const header = new Uint8Array(buffer.slice(0, 2));
      if (header[0] !== 0x50 || header[1] !== 0x4b) {
        lastError = 'Downloaded payload is not a valid APK/ZIP package.';
        continue;
      }

      const blob = new Blob([buffer], { type: 'application/vnd.android.package-archive' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
      return;
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Network error downloading APK';
    }
  }

  throw new Error(lastError);
}
