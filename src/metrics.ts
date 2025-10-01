export type NavMetrics = {
  ttfb?: number; // ms
  dcl?: number; // DOMContentLoaded
  load?: number; // load event end
  transferSize?: number; // bytes
};

export type DataMetrics = {
  fetchTimeMs: number;
  ttfb?: number;
  transferSize?: number;
  decodedBodySize?: number;
  cacheHit?: boolean;
};

export type ImageMetrics = {
  name: string;
  loadTime: number;
  size: string;
  cacheHit: boolean;
  error?: string;
};

export type ApiMetrics = {
  name: string;
  url: string;
  loadTime: number;
  dataSize: number;
  cacheHit: boolean;
  error?: string;
  itemCount?: number;
};

export function measureNavigation(): NavMetrics {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (!nav) return {};
  const ttfb = nav.responseStart ? Math.max(0, nav.responseStart - nav.startTime) : undefined;
  const dcl = nav.domContentLoadedEventEnd - nav.startTime;
  const load = nav.loadEventEnd - nav.startTime;
  const transferSize = (nav as any).transferSize ?? undefined;
  return { ttfb, dcl, load, transferSize };
}

export async function measureDataFetch(url: string): Promise<DataMetrics> {
  const t0 = performance.now();
  const res = await fetch(url, { cache: 'no-cache' });
  const t1 = performance.now();
  await res.json();
  // obter resource timing (pode aparecer após await)
  const entries = performance.getEntriesByName(url);
  const rt = entries[entries.length - 1] as PerformanceResourceTiming | undefined;
  const ttfb = rt ? Math.max(0, rt.responseStart - rt.startTime) : undefined;
  const transferSize = rt ? (rt as any).transferSize : undefined;
  const decodedBodySize = rt ? (rt as any).decodedBodySize : undefined;
  const cacheHit = typeof transferSize === 'number' && typeof decodedBodySize === 'number' && transferSize === 0 && decodedBodySize > 0;
  return { fetchTimeMs: t1 - t0, ttfb, transferSize, decodedBodySize, cacheHit };
}

