/**
 * The exported Android project is made of this repository's own android/ and
 * native/ sources plus the web bundle that is currently running, so it cannot
 * drift away from the app itself.
 */
const androidFiles = import.meta.glob(
  [
    '../../android/**/*.{kts,kt,xml,properties,sh,json,txt}',
    '!../../android/app/src/main/assets/**',
    '!../../android/**/build/**',
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

const nativeFiles = import.meta.glob(
  ['../../native/**/*.{c,h,sh,txt,example,md}', '!../../native/build/**'],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

async function fetchText(url: URL): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error('تعذرت قراءة ملفات الواجهة.');
  return res.text();
}

export async function collectProjectSources(): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const [path, content] of Object.entries(androidFiles)) {
    out[path.replace('../../android/', '')] = content;
  }
  for (const [path, content] of Object.entries(nativeFiles)) {
    out[path.replace('../../', '')] = content;
  }

  const pageUrl = new URL(window.location.pathname, window.location.origin);
  const html = await fetchText(pageUrl);
  const refs = [...html.matchAll(/(?:src|href)="\.?\/(assets\/[^"]+)"/g)].map((m) => m[1]);
  if (refs.length === 0) {
    throw new Error('تصدير المشروع متاح في النسخة المبنية فقط (npm run build).');
  }
  const www = 'app/src/main/assets/www/';
  // The WebView serves the bundle from /assets/www/, so references must be relative.
  out[`${www}index.html`] = html.replace(/(src|href)="\/assets\//g, '$1="./assets/');
  for (const ref of refs) {
    out[www + ref] = await fetchText(new URL(ref, pageUrl));
  }
  return out;
}
