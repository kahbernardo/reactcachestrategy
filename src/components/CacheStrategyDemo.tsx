import React, { useState } from 'react';
import { Database, Zap, HardDrive, Layers, Cloud } from 'lucide-react';
import { fetchWithHttpCache, fetchWithStaleWhileRevalidate, CacheSource, FetchResult } from '../cacheStrategies';

interface CacheDemo {
  name: string;
  url: string;
  strategy: 'http-cache' | 'stale-while-revalidate';
  description: string;
}

export const CacheStrategyDemo: React.FC = () => {
  const [results, setResults] = useState<Map<string, FetchResult<any>>>(new Map());
  const [loading, setLoading] = useState<string | null>(null);

  const demos: CacheDemo[] = [
    {
      name: 'HTTP Cache',
      url: 'https://jsonplaceholder.typicode.com/posts/1',
      strategy: 'http-cache',
      description: 'Navegador/CDN com Cache-Control headers'
    },
    {
      name: 'StaleWhileRevalidate',
      url: 'https://jsonplaceholder.typicode.com/users/1',
      strategy: 'stale-while-revalidate',
      description: 'IndexedDB + revalidação em background'
    }
  ];

  const loadResource = async (demo: CacheDemo) => {
    setLoading(demo.name);
    
    try {
      const result = demo.strategy === 'http-cache'
        ? await fetchWithHttpCache(demo.url)
        : await fetchWithStaleWhileRevalidate(demo.url);
      
      setResults(prev => new Map(prev).set(demo.name, result));
    } catch (error) {
      console.error('Error loading:', error);
    } finally {
      setLoading(null);
    }
  };

  const getSourceIcon = (source?: CacheSource) => {
    switch (source) {
      case 'memory':
        return <Zap size={16} color="#fbbf24" />;
      case 'indexeddb':
        return <Database size={16} color="#3b82f6" />;
      case 'http-cache':
        return <HardDrive size={16} color="#8b5cf6" />;
      case 'service-worker':
        return <Layers size={16} color="#10b981" />;
      case 'network':
        return <Cloud size={16} color="#ef4444" />;
      default:
        return <Cloud size={16} color="#6b7280" />;
    }
  };

  const getSourceColor = (source?: CacheSource) => {
    switch (source) {
      case 'memory': return '#fbbf24';
      case 'indexeddb': return '#3b82f6';
      case 'http-cache': return '#8b5cf6';
      case 'service-worker': return '#10b981';
      case 'network': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getSourceLabel = (source?: CacheSource) => {
    switch (source) {
      case 'memory': return 'Memory (LRU)';
      case 'indexeddb': return 'IndexedDB';
      case 'http-cache': return 'HTTP Cache';
      case 'service-worker': return 'Service Worker';
      case 'network': return 'Network';
      default: return 'Unknown';
    }
  };

  return (
    <div style={{
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{
          fontSize: '20px',
          fontWeight: '600',
          color: '#ffffff',
          margin: '0 0 8px 0'
        }}>
          🎯 Estratégias de Cache
        </h3>
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          margin: '0'
        }}>
          Demonstração de diferentes camadas de cache com detecção automática de fonte
        </p>
      </div>

      {/* Grid de estratégias */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px'
      }}>
        {demos.map(demo => {
          const result = results.get(demo.name);
          const isLoading = loading === demo.name;
          
          return (
            <div
              key={demo.name}
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.2)',
                borderRadius: '12px',
                padding: '20px',
                border: result 
                  ? `1px solid ${getSourceColor(result.source)}40`
                  : '1px solid rgba(255, 255, 255, 0.05)',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px'
              }}>
                <div>
                  <h4 style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#ffffff',
                    margin: '0 0 4px 0'
                  }}>
                    {demo.name}
                  </h4>
                  <p style={{
                    fontSize: '12px',
                    color: '#94a3b8',
                    margin: '0'
                  }}>
                    {demo.description}
                  </p>
                </div>
                
                <button
                  onClick={() => loadResource(demo)}
                  disabled={isLoading}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: isLoading ? 'rgba(59, 130, 246, 0.5)' : 'rgba(59, 130, 246, 1)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '600',
                    fontSize: '12px',
                    cursor: isLoading ? 'not-allowed' : 'pointer'
                  }}
                >
                  {isLoading ? 'Carregando...' : 'Testar'}
                </button>
              </div>

              {result && (
                <div style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '8px',
                  padding: '12px',
                  border: `1px solid ${getSourceColor(result.source)}40`
                }}>
                  {/* Fonte */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '8px',
                    padding: '6px 10px',
                    backgroundColor: `${getSourceColor(result.source)}20`,
                    borderRadius: '6px',
                    border: `1px solid ${getSourceColor(result.source)}40`
                  }}>
                    {getSourceIcon(result.source)}
                    <span style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      color: getSourceColor(result.source)
                    }}>
                      Fonte: {getSourceLabel(result.source)}
                    </span>
                  </div>

                  {/* Métricas */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '8px',
                    fontSize: '12px',
                    color: '#d1d5db'
                  }}>
                    <div>
                      <span style={{ color: '#94a3b8' }}>Tempo:</span>{' '}
                      <strong style={{ color: '#10b981' }}>{result.loadTime.toFixed(1)}ms</strong>
                    </div>
                    {result.size !== undefined && (
                      <div>
                        <span style={{ color: '#94a3b8' }}>Transfer:</span>{' '}
                        <strong>{result.size === 0 ? 'Cache' : `${result.size}B`}</strong>
                      </div>
                    )}
                    {result.age !== undefined && (
                      <div>
                        <span style={{ color: '#94a3b8' }}>Age:</span>{' '}
                        <strong>{result.age}s</strong>
                      </div>
                    )}
                    {result.cacheStatus && (
                      <div>
                        <span style={{ color: '#94a3b8' }}>Status:</span>{' '}
                        <strong>{result.cacheStatus}</strong>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legenda das fontes */}
      <div style={{
        marginTop: '20px',
        padding: '16px',
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.05)'
      }}>
        <div style={{
          fontSize: '13px',
          fontWeight: '600',
          color: '#ffffff',
          marginBottom: '12px'
        }}>
          📚 Camadas de Cache (ordem de prioridade):
        </div>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '8px',
          fontSize: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={14} color="#fbbf24" />
            <span style={{ color: '#d1d5db' }}>
              <strong style={{ color: '#fbbf24' }}>Memory</strong> - ~0ms (LRU)
            </span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={14} color="#3b82f6" />
            <span style={{ color: '#d1d5db' }}>
              <strong style={{ color: '#3b82f6' }}>IndexedDB</strong> - ~5ms
            </span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HardDrive size={14} color="#8b5cf6" />
            <span style={{ color: '#d1d5db' }}>
              <strong style={{ color: '#8b5cf6' }}>HTTP Cache</strong> - ~10ms
            </span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={14} color="#10b981" />
            <span style={{ color: '#d1d5db' }}>
              <strong style={{ color: '#10b981' }}>Service Worker</strong> - ~20ms
            </span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cloud size={14} color="#ef4444" />
            <span style={{ color: '#d1d5db' }}>
              <strong style={{ color: '#ef4444' }}>Network</strong> - 100-500ms
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
