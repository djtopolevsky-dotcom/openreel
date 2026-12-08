import '@testing-library/jest-dom';

const { initLanguage } = await import('@openreel/i18n');
const { loadDictionary } = await import('@openreel/i18n/translate');
await Promise.all((["uk", "zh-CN", "vi", "tr", "fr", "cs"] as const).map(loadDictionary));
initLanguage({ storage: null, forcedLocale: 'en' });

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(globalThis, 'ResizeObserver', {
  writable: true,
  value: ResizeObserverMock,
});
