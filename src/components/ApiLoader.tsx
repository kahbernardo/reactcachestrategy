import React, { useState, useEffect } from 'react';
import { Globe, Loader, CheckCircle, AlertCircle, Database } from 'lucide-react';

interface ApiMetrics {
  name: string;
  url: string;
  loadTime: number;
  dataSize: number;
  cacheHit: boolean;
  error?: string;
  itemCount?: number;
}

interface ApiLoaderProps {
  onApiLoaded: (metrics: ApiMetrics) => void;
  autoLoadTrigger?: number;
}

export const ApiLoader: React.FC<ApiLoaderProps> = ({ onApiLoaded, autoLoadTrigger }) => {
  const [apis, setApis] = useState<ApiMetrics[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentApi, setCurrentApi] = useState<string | null>(null);
  
  // Auto-carregar quando o trigger mudar
  useEffect(() => {
    if (autoLoadTrigger && autoLoadTrigger > 0) {
      loadAllApis();
    }
  }, [autoLoadTrigger]);

  const apiList = [
    { 
      name: 'Posts (JSONPlaceholder)', 
      url: 'https://jsonplaceholder.typicode.com/posts',
      description: '100 posts de blog' 
    },
    { 
      name: 'Users (JSONPlaceholder)', 
      url: 'https://jsonplaceholder.typicode.com/users',
      description: '10 usuários' 
    },
    { 
      name: 'Photos (JSONPlaceholder)', 
      url: 'https://jsonplaceholder.typicode.com/photos?_limit=50',
      description: '50 fotos com URLs' 
    },
    { 
      name: 'Comments (JSONPlaceholder)', 
      url: 'https://jsonplaceholder.typicode.com/comments?_limit=100',
      description: '100 comentários' 
    },
    { 
      name: 'Random Users (RandomUser)', 
      url: 'https://randomuser.me/api/?results=50',
      description: '50 usuários aleatórios' 
    }
  ];

  const loadApi = async (apiInfo: typeof apiList[0]) => {
    const startTime = performance.now();
    setCurrentApi(apiInfo.name);

    try {
      const response = await fetch(apiInfo.url, {
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      
      const data = await response.json();
      const endTime = performance.now();
      const loadTime = endTime - startTime;
      
      // Calcular tamanho aproximado dos dados
      const dataSize = new Blob([JSON.stringify(data)]).size;
      
      // Verificar se veio do cache (loadTime muito baixo indica cache)
      const cacheHit = loadTime < 50;
      
      const itemCount = Array.isArray(data) ? data.length : (data.results?.length || 1);
      
      const metrics: ApiMetrics = {
        name: apiInfo.name,
        url: apiInfo.url,
        loadTime,
        dataSize,
        cacheHit,
        itemCount
      };
      
      return metrics;
    } catch (error) {
      const endTime = performance.now();
      const loadTime = endTime - startTime;
      
      return {
        name: apiInfo.name,
        url: apiInfo.url,
        loadTime,
        dataSize: 0,
        cacheHit: false,
        error: 'Erro ao carregar dados'
      };
    }
  };

  const loadAllApis = async () => {
    setLoading(true);
    setApis([]);
    setCurrentApi(null);

    const results: ApiMetrics[] = [];
    
    for (const api of apiList) {
      const metrics = await loadApi(api);
      results.push(metrics);
      setApis([...results]);
      onApiLoaded(metrics);
      
      // Pequena pausa entre carregamentos para melhor visualização
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    setLoading(false);
    setCurrentApi(null);
  };

  const getStatusIcon = (api: ApiMetrics) => {
    if (api.error) {
      return <AlertCircle size={16} color="#ef4444" />;
    }
    if (api.cacheHit) {
      return <CheckCircle size={16} color="#10b981" />;
    }
    return <Database size={16} color="#3b82f6" />;
  };

  const getStatusColor = (api: ApiMetrics) => {
    if (api.error) return '#ef4444';
    if (api.cacheHit) return '#10b981';
    return '#3b82f6';
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  };

  return (
    <div style={{
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px'
      }}>
        <div>
          <h3 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#ffffff',
            margin: '0 0 4px 0'
          }}>
            APIs Públicas
          </h3>
          <p style={{
            fontSize: '14px',
            color: '#94a3b8',
            margin: '0'
          }}>
            Teste de cache com dados reais de APIs externas
          </p>
        </div>
        
        <button
          onClick={loadAllApis}
          disabled={loading}
          style={{
            padding: '12px 24px',
            backgroundColor: loading ? 'rgba(139, 92, 246, 0.5)' : 'rgba(139, 92, 246, 1)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s ease'
          }}
        >
          {loading ? (
            <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
          ) : (
            <Globe size={16} />
          )}
          {loading ? 'Carregando...' : 'Carregar APIs'}
        </button>
      </div>

      {/* Lista de APIs */}
      <div style={{
        display: 'grid',
        gap: '12px'
      }}>
        {apiList.map((api) => {
          const loadedApi = apis.find(a => a.name === api.name);
          const isCurrent = currentApi === api.name;
          
          return (
            <div
              key={api.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                backgroundColor: isCurrent 
                  ? 'rgba(139, 92, 246, 0.1)' 
                  : loadedApi 
                    ? 'rgba(255, 255, 255, 0.05)' 
                    : 'rgba(255, 255, 255, 0.02)',
                borderRadius: '8px',
                border: isCurrent 
                  ? '1px solid rgba(139, 92, 246, 0.3)' 
                  : '1px solid rgba(255, 255, 255, 0.1)',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                flex: 1
              }}>
                {isCurrent ? (
                  <Loader size={20} style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  getStatusIcon(loadedApi || { name: api.name, url: api.url, loadTime: 0, dataSize: 0, cacheHit: false })
                )}
                
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#ffffff',
                    marginBottom: '2px'
                  }}>
                    {api.name}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#94a3b8'
                  }}>
                    {api.description}
                  </div>
                </div>
              </div>
              
              <div style={{
                textAlign: 'right',
                minWidth: '120px'
              }}>
                {loadedApi ? (
                  <>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: getStatusColor(loadedApi),
                      marginBottom: '2px'
                    }}>
                      {loadedApi.loadTime.toFixed(0)}ms
                    </div>
                    <div style={{
                      fontSize: '11px',
                      color: '#6b7280',
                      marginBottom: '2px'
                    }}>
                      {formatSize(loadedApi.dataSize)}
                      {loadedApi.itemCount && ` • ${loadedApi.itemCount} itens`}
                    </div>
                    <div style={{
                      fontSize: '11px',
                      fontWeight: '600',
                      color: loadedApi.cacheHit ? '#10b981' : '#3b82f6'
                    }}>
                      {loadedApi.cacheHit ? '✓ Cache' : '↓ Network'}
                    </div>
                  </>
                ) : (
                  <div style={{
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>
                    {isCurrent ? 'Carregando...' : 'Não carregada'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Estatísticas */}
      {apis.length > 0 && (
        <div style={{
          marginTop: '20px',
          padding: '16px',
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '8px',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
            gap: '16px',
            textAlign: 'center'
          }}>
            <div>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#ffffff',
                marginBottom: '4px'
              }}>
                {apis.length}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#94a3b8'
              }}>
                APIs
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#10b981',
                marginBottom: '4px'
              }}>
                {apis.filter(api => api.cacheHit).length}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#94a3b8'
              }}>
                Cache Hits
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#3b82f6',
                marginBottom: '4px'
              }}>
                {apis.filter(api => !api.cacheHit && !api.error).length}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#94a3b8'
              }}>
                Network
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#f59e0b',
                marginBottom: '4px'
              }}>
                {(apis.reduce((acc, api) => acc + api.loadTime, 0) / apis.length).toFixed(0)}ms
              </div>
              <div style={{
                fontSize: '12px',
                color: '#94a3b8'
              }}>
                Tempo Médio
              </div>
            </div>
            
            <div>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#8b5cf6',
                marginBottom: '4px'
              }}>
                {formatSize(apis.reduce((acc, api) => acc + api.dataSize, 0))}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#94a3b8'
              }}>
                Total Dados
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
