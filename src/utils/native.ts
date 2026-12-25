/** Bridge exposed by MainActivity when the UI runs inside the Android app. */
export interface AdrenoNativeBridge {
  runCli: (mode: string, confText: string, appName: string) => string;
  listNativeLibs: () => string;
  takePendingNsp: () => string;
  saveFile: (name: string, base64: string, mime: string) => boolean;
  getDeviceSpecsJson: () => string;
}

declare global {
  interface Window {
    AdrenoNative?: AdrenoNativeBridge;
  }
}

export function nativeBridge(): AdrenoNativeBridge | undefined {
  return typeof window === 'undefined' ? undefined : window.AdrenoNative;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}
