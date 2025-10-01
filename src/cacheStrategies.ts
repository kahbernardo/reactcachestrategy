import { openDB, DBSchema, IDBPDatabase } from 'idb';

// ==================== IndexedDB ====================
interface CacheDB extends DBSchema {
  'catalog': {
    key: string;
    value: {
      id: string;
      data: any;
      timestamp: number;
      ttl: number;
    };
  };
  'api-cache': {
    key: string;
    value: {
      url: string;
      data: any;
      timestamp: number;
      ttl: number;
    };
  };
}

let dbInstance: IDBPDatabase<CacheDB> | null = null;

export async function initIndexedDB() {
  if (dbInstance) return dbInstance;
  
  dbInstance = await openDB<CacheDB>('loadtime-lab-cache', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('catalog')) {
        db.createObjectStore('catalog', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('api-cache')) {
        db.createObjectStore('api-cache', { keyPath: 'url' });
      }
    },
  });
  
  return dbInstance;
}

export async function setIndexedDBCache(store: 'catalog' | 'api-cache', key: string, data: any, ttlSeconds: number = 3600) {
  const db = await initIndexedDB();
  const entry = store === 'catalog' 
    ? { id: key, data, timestamp: Date.now(), ttl: ttlSeconds * 1000 }
    : { url: key, data, timestamp: Date.now(), ttl: ttlSeconds * 1000 };
  await db.put(store, entry as any);
}

export async function getIndexedDBCache(store: 'catalog' | 'api-cache', key: string): Promise<any | null> {
  const db = await initIndexedDB();
  const cached = await db.get(store, key);
  
  if (!cached) return null;
  
  // Verificar TTL
  const now = Date.now();
  if (now - cached.timestamp > cached.ttl) {
    await db.delete(store, key);
    return null;
  }
  
  return cached.data;
}

export async function clearIndexedDBCache() {
  const db = await initIndexedDB();
  await db.clear('catalog');
  await db.clear('api-cache');
}

// ==================== Memory Cache (LRU) ====================
class LRUCache<T> {
  private cache: Map<string, { value: T; timestamp: number }>;
  private maxSize: number;
  private ttl: number;

  constructor(maxSize: number = 50, ttlSeconds: number = 300) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.ttl = ttlSeconds * 1000;
  }

  set(key: string, value: T): void {
    // Remover se já existe para atualizar ordem
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    // Remover item mais antigo se atingiu limite
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, { value, timestamp: Date.now() });
  }

  get(key: string): T | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    // Verificar TTL
    if (Date.now() - cached.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    // Mover para o final (mais recente)
    this.cache.delete(key);
    this.cache.set(key, cached);

    return cached.value;
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }
}

export const memoryCache = new LRUCache(50, 300);

// ==================== Fetch com Cache Strategies ====================

export type CacheSource = 'http-cache' | 'service-worker' | 'indexeddb' | 'memory' | 'network';

export interface FetchResult<T> {
  data: T;
  source: CacheSource;
  loadTime: number;
  size?: number;
  age?: number;
  cacheStatus?: string;
}

export async function fetchWithHttpCache<T>(url: string): Promise<FetchResult<T>> {
  const startTime = performance.now();
  
  // 1. Tentar memory cache primeiro
  const memCached = memoryCache.get(url);
  if (memCached) {
    return {
      data: memCached as T,
      source: 'memory',
      loadTime: performance.now() - startTime
    };
  }

  // 2. Tentar IndexedDB
  const idbCached = await getIndexedDBCache('api-cache', url);
  if (idbCached) {
    memoryCache.set(url, idbCached);
    return {
      data: idbCached as T,
      source: 'indexeddb',
      loadTime: performance.now() - startTime
    };
  }

  // 3. Fazer fetch (vai usar HTTP Cache ou Service Worker automaticamente)
  const response = await fetch(url, {
    headers: {
      'Cache-Control': 'public, max-age=600, stale-while-revalidate=60'
    }
  });
  
  const data = await response.json();
  const endTime = performance.now();
  
  // Detectar fonte através de PerformanceResourceTiming
  const entries = performance.getEntriesByName(url);
  const rt = entries[entries.length - 1] as PerformanceResourceTiming | undefined;
  
  let source: CacheSource = 'network';
  let size = rt ? (rt as any).transferSize : undefined;
  
  // transferSize === 0 indica HTTP cache ou Service Worker
  if (size === 0 && rt && (rt as any).decodedBodySize > 0) {
    // Tentar detectar se é SW ou HTTP cache
    const age = response.headers.get('age');
    const cacheStatus = response.headers.get('cf-cache-status') || response.headers.get('x-cache');
    
    if (age || cacheStatus) {
      source = 'http-cache';
    } else {
      source = 'service-worker';
    }
  }
  
  // Salvar em IndexedDB e Memory para próximas
  await setIndexedDBCache('api-cache', url, data, 600);
  memoryCache.set(url, data);
  
  return {
    data,
    source,
    loadTime: endTime - startTime,
    size,
    age: response.headers.get('age') ? parseInt(response.headers.get('age') || '0') : undefined,
    cacheStatus: response.headers.get('cf-cache-status') || response.headers.get('x-cache') || undefined
  };
}

export async function fetchWithStaleWhileRevalidate<T>(url: string): Promise<FetchResult<T>> {
  const startTime = performance.now();
  
  // 1. Memory cache primeiro (mais rápido)
  const memCached = memoryCache.get(url);
  if (memCached) {
    return {
      data: memCached as T,
      source: 'memory',
      loadTime: performance.now() - startTime
    };
  }

  // 2. IndexedDB (stale)
  const idbCached = await getIndexedDBCache('api-cache', url);
  
  // Se tem cache, retorna imediatamente e atualiza em background
  if (idbCached) {
    // Revalidar em background
    fetch(url).then(async res => {
      const freshData = await res.json();
      await setIndexedDBCache('api-cache', url, freshData, 600);
      memoryCache.set(url, freshData);
    }).catch(() => {});
    
    memoryCache.set(url, idbCached);
    return {
      data: idbCached as T,
      source: 'indexeddb',
      loadTime: performance.now() - startTime
    };
  }

  // 3. Network se não tem cache
  const response = await fetch(url);
  const data = await response.json();
  
  await setIndexedDBCache('api-cache', url, data, 600);
  memoryCache.set(url, data);
  
  return {
    data: data as T,
    source: 'network',
    loadTime: performance.now() - startTime
  };
}
