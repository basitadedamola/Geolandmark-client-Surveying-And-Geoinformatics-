// Works out where the API lives. The web build calls /api on its own origin (Vite
// proxies it in development, nginx in Docker). The desktop build runs inside the
// Go shell, which stores the server address the user picked.

export interface DesktopSettings {
  apiUrl: string;
}

interface DesktopBridge {
  GetSettings(): Promise<DesktopSettings>;
  SaveSettings(settings: DesktopSettings): Promise<DesktopSettings>;
  CheckServer(apiUrl: string): Promise<string>;
  AppVersion(): Promise<string>;
}

declare global {
  interface Window {
    go?: { main?: { App?: DesktopBridge } };
  }
}

export const isDesktop = import.meta.env.VITE_DESKTOP === 'true';

export function desktopBridge(): DesktopBridge | undefined {
  return window.go?.main?.App;
}

let apiBase = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/+$/, '');

export function getApiBase() {
  return apiBase;
}

export function setApiBase(url: string) {
  apiBase = url.replace(/\/+$/, '');
}

/** Called once before the app renders. */
export async function loadRuntimeConfig() {
  const bridge = desktopBridge();
  if (!bridge) return;
  try {
    const settings = await bridge.GetSettings();
    if (settings.apiUrl) setApiBase(settings.apiUrl);
  } catch (error) {
    console.error('Could not read desktop settings', error);
  }
}
