import { useEffect, useMemo, useState } from 'react';
import { measureNavigation, measureDataFetch, NavMetrics, DataMetrics, ImageMetrics, ApiMetrics } from './metrics';
import { PerformanceChart } from './components/PerformanceChart';
import { MetricCard } from './components/MetricCard';
import { CacheStatusCard } from './components/CacheStatusCard';
import { ActionButtons } from './components/ActionButtons';
import { ImageLoader } from './components/ImageLoader';
import { ImageStats } from './components/ImageStats';
import { ApiLoader } from './components/ApiLoader';
import { SavingsCard } from './components/SavingsCard';
import { CacheStrategyDemo } from './components/CacheStrategyDemo';
import { Zap, Clock, Database, TrendingUp, HardDrive, Layers, CheckCircle } from 'lucide-react';

function delta(a?: number, b?: number) {
  if (a == null || b == null) return undefined;
  return a - b;
}

type Persisted = { 
  baseline: { nav: NavMetrics; data: DataMetrics; images: ImageMetrics[]; apis: ApiMetrics[] };
  current: { nav: NavMetrics; data: DataMetrics; images: ImageMetrics[]; apis: ApiMetrics[] };
  timestamp: number;
  loadCount: number;
};

export default function App(){
  const [nav, setNav] = useState<NavMetrics>({});
  const [data, setData] = useState<DataMetrics | null>(null);
  const [images, setImages] = useState<ImageMetrics[]>([]);
  const [apiData, setApiData] = useState<ApiMetrics[]>([]);
  const [baseline, setBaseline] = useState<{ nav: NavMetrics; data: DataMetrics; images: ImageMetrics[]; apis: ApiMetrics[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadCount, setLoadCount] = useState(0);
  const [autoLoadTrigger, setAutoLoadTrigger] = useState(0);

  useEffect(()=>{
    const m = measureNavigation();
    setNav(m);
    
    // Carregar métricas salvas
    const stored = localStorage.getItem('metricsBaseline');
    if (stored) {
      const parsed: Persisted = JSON.parse(stored);
      setBaseline(parsed.baseline);
      // Recuperar contador de carregamentos
      setLoadCount(parsed.loadCount || 0);
    }
    
    measureDataFetch('/data.json').then(setData);
    
    // Auto-carregar APIs e imagens após um delay
    const timer = setTimeout(() => {
      setAutoLoadTrigger(prev => prev + 1);
    }, 500);
    
    return () => clearTimeout(timer);
  },[]);

  const handleImageLoaded = (imageMetrics: ImageMetrics) => {
    setImages(prev => {
      const updated = [...prev];
      const existingIndex = updated.findIndex(img => img.name === imageMetrics.name);
      if (existingIndex >= 0) {
        updated[existingIndex] = imageMetrics;
      } else {
        updated.push(imageMetrics);
      }
      return updated;
    });
  };

  const handleApiLoaded = (apiMetrics: ApiMetrics) => {
    setApiData(prev => {
      const updated = [...prev];
      const existingIndex = updated.findIndex(api => api.name === apiMetrics.name);
      if (existingIndex >= 0) {
        updated[existingIndex] = apiMetrics;
      } else {
        updated.push(apiMetrics);
      }
      return updated;
    });
  };

  const chartData = useMemo(()=>{
    const b = baseline?.nav;
    const bd = baseline?.data;
    const currentImageTime = images.length > 0 ? images.reduce((acc, img) => acc + img.loadTime, 0) : 0;
    const baselineImageTime = baseline?.images?.length ? baseline.images.reduce((acc, img) => acc + img.loadTime, 0) : 0;
    const currentApiTime = apiData.length > 0 ? apiData.reduce((acc, api) => acc + api.loadTime, 0) : 0;
    const baselineApiTime = baseline?.apis?.length ? baseline.apis.reduce((acc, api) => acc + api.loadTime, 0) : 0;
    
    return [
      { name: 'TTFB', current: nav.ttfb || 0, previous: b?.ttfb || 0, improvement: delta(b?.ttfb, nav.ttfb) || 0 },
      { name: 'DCL', current: nav.dcl || 0, previous: b?.dcl || 0, improvement: delta(b?.dcl, nav.dcl) || 0 },
      { name: 'Data (6.5MB)', current: data?.fetchTimeMs || 0, previous: bd?.fetchTimeMs || 0, improvement: delta(bd?.fetchTimeMs, data?.fetchTimeMs) || 0 },
      { name: 'APIs Total', current: currentApiTime, previous: baselineApiTime, improvement: delta(baselineApiTime, currentApiTime) || 0 },
      { name: 'Imagens Total', current: currentImageTime, previous: baselineImageTime, improvement: delta(baselineImageTime, currentImageTime) || 0 },
    ];
  },[nav, data, baseline, images, apiData]);

  const saveAsBaseline = () => {
    if (!data) return;
    setIsLoading(true);
    
    const newLoadCount = loadCount + 1;
    
    const payload: Persisted = {
      baseline: baseline || { nav, data, images, apis: apiData }, // Mantém baseline se já existe
      current: { nav, data, images, apis: apiData },
      timestamp: Date.now(),
      loadCount: newLoadCount
    };
    
    localStorage.setItem('metricsBaseline', JSON.stringify(payload));
    setTimeout(() => location.reload(), 500);
  };

  const clearAll = async () => {
    setIsLoading(true);
    localStorage.removeItem('metricsBaseline');
    setLoadCount(0);
    const keys = await caches.keys();
    await Promise.all(keys.map(k => caches.delete(k)));
    setTimeout(() => location.reload(), 500);
  };

  // Calcular economia
  const savings = useMemo(() => {
    if (!baseline || loadCount === 0) return null;
    
    const baselineTime = (baseline.data?.fetchTimeMs || 0) + 
                        (baseline.images?.reduce((acc, img) => acc + img.loadTime, 0) || 0) +
                        (baseline.apis?.reduce((acc, api) => acc + api.loadTime, 0) || 0);
    
    const currentTime = (data?.fetchTimeMs || 0) + 
                       (images.reduce((acc, img) => acc + img.loadTime, 0)) +
                       (apiData.reduce((acc, api) => acc + api.loadTime, 0));
    
    const timeSavedPerLoad = Math.max(0, baselineTime - currentTime);
    const totalTimeSaved = timeSavedPerLoad * loadCount;
    
    // Calcular dados economizados (assumindo que cache hit não transfere dados)
    const baselineDataSize = (baseline.data?.decodedBodySize || 0) + 
                            (baseline.apis?.reduce((acc, api) => acc + api.dataSize, 0) || 0);
    
    const cacheHits = images.filter(img => img.cacheHit).length + 
                     apiData.filter(api => api.cacheHit).length +
                     (data?.cacheHit ? 1 : 0);
    
    const totalRequests = images.length + apiData.length + 1;
    const dataSavedBytes = (cacheHits / totalRequests) * baselineDataSize * loadCount;
    
    // Estimativa de CO2 economizado (0.5g CO2 por MB transferido aproximadamente)
    const co2SavedGrams = (dataSavedBytes / 1024 / 1024) * 0.5;
    
    return {
      timeSavedPerLoad,
      totalTimeSaved,
      dataSavedBytes,
      co2SavedGrams,
      cacheHitRate: (cacheHits / totalRequests) * 100,
      loadCount
    };
  }, [baseline, loadCount, data, images, apiData]);

  const overallImprovement = useMemo(() => {
    if (!baseline) return null;
    const improvements = chartData
      .filter(d => d.previous > 0) // Apenas onde há baseline
      .map(d => d.improvement)
      .filter((imp): imp is number => imp != null && imp !== 0);
    if (improvements.length === 0) return null;
    return improvements.reduce((a, b) => a + b, 0) / improvements.length;
  }, [chartData, baseline]);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      color: '#ffffff',
      fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(10px)'
      }}>
        <div style={{
          maxWidth: '80rem',
          margin: '0 auto',
          padding: '32px 24px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            marginBottom: '16px'
          }}>
            <div style={{
              padding: '12px',
              background: 'linear-gradient(135deg, #3b82f6 0%, #9333ea 100%)',
              borderRadius: '12px'
            }}>
              <Zap size={32} color="#ffffff" />
            </div>
            <div>
              <h1 style={{
                fontSize: '36px',
                fontWeight: '700',
                background: 'linear-gradient(135deg, #ffffff 0%, #d1d5db 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                margin: '0 0 4px 0'
              }}>
                LoadTime Lab
              </h1>
              <p style={{
                color: '#9ca3af',
                margin: '0',
                fontSize: '16px'
              }}>
                Análise de Performance PWA • Baseline vs Cache
              </p>
            </div>
          </div>
          
          {overallImprovement != null && baseline && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              width: 'fit-content'
            }}>
              <TrendingUp size={20} color="#10b981" />
              <span style={{
                fontSize: '14px',
                color: '#d1d5db'
              }}>
                Melhoria vs Baseline: <span style={{
                  color: '#10b981',
                  fontWeight: '600'
                }}>
                  {Math.abs(overallImprovement).toFixed(0)}ms ({((Math.abs(overallImprovement) / 
                    chartData.filter(d => d.previous > 0).reduce((acc, d) => acc + d.previous, 0) * 
                    chartData.filter(d => d.previous > 0).length) * 100).toFixed(0)}% mais rápido)
                </span>
              </span>
            </div>
          )}
        </div>
      </div>

      <div style={{
        maxWidth: '80rem',
        margin: '0 auto',
        padding: '32px 24px'
      }}>
        {/* Description */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          marginBottom: '32px'
        }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#ffffff',
            margin: '0 0 12px 0'
          }}>
            Como testar o impacto do cache
          </h2>
          <div style={{
            color: '#d1d5db',
            lineHeight: '1.6',
            margin: '0'
          }}>
            <p style={{ margin: '0 0 12px 0' }}>
              Este laboratório compara <strong>sempre com a primeira navegação (baseline)</strong> para mostrar 
              o impacto acumulado do cache PWA.
            </p>
            <ol style={{
              paddingLeft: '20px',
              margin: '0',
              display: 'grid',
              gap: '8px'
            }}>
              <li><strong>1. Limpe os caches</strong> (botão vermelho) para começar do zero</li>
              <li><strong>2. Aguarde o carregamento automático</strong> - observe os tempos (baseline - SEM CACHE 🐢)</li>
              <li><strong>3. Clique em "Atualizar App (com cache)"</strong> para recarregar</li>
              <li><strong>4. Veja a mágica acontecer!</strong> Tudo carrega novamente, mas COM CACHE 🚀</li>
              <li><strong>5. Compare as barras verdes vs vermelhas</strong> no gráfico - a diferença é DRAMÁTICA!</li>
            </ol>
            {baseline && (
              <div style={{
                marginTop: '12px',
                padding: '16px',
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(6, 182, 212, 0.15) 100%)',
                borderRadius: '10px',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                fontSize: '14px',
                color: '#ffffff'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <CheckCircle size={18} color="#10b981" />
                  <strong style={{ color: '#10b981' }}>Baseline Salvo!</strong>
                </div>
                <div style={{ color: '#d1d5db', fontSize: '13px' }}>
                  Todas as métricas são comparadas com a primeira navegação (barras vermelhas no gráfico).
                  Clique em "Atualizar App" para ver a diferença com cache ativo!
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Savings Card - DESTAQUE NO TOPO */}
        {savings && (
          <div style={{ marginBottom: '32px' }}>
            <SavingsCard
              timeSavedPerLoad={savings.timeSavedPerLoad}
              totalTimeSaved={savings.totalTimeSaved}
              dataSavedBytes={savings.dataSavedBytes}
              co2SavedGrams={savings.co2SavedGrams}
              cacheHitRate={savings.cacheHitRate}
              loadCount={savings.loadCount}
            />
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ marginBottom: '32px' }}>
          <ActionButtons onReload={saveAsBaseline} onClearCache={clearAll} isLoading={isLoading} />
        </div>

        {/* Metrics Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px',
          marginBottom: '32px'
        }}>
          <MetricCard 
            title="Time To First Byte"
            current={nav.ttfb}
            previous={baseline?.nav.ttfb}
            unit="ms"
            isImprovement={true}
          />
          <MetricCard 
            title="DOM Content Loaded"
            current={nav.dcl}
            previous={baseline?.nav.dcl}
            unit="ms"
            isImprovement={true}
          />
          <MetricCard 
            title="Data Fetch (28.7MB)"
            current={data?.fetchTimeMs}
            previous={baseline?.data.fetchTimeMs}
            unit="ms"
            isImprovement={true}
          />
          <MetricCard 
            title="Tempo Total Imagens"
            current={images.length > 0 ? images.reduce((acc, img) => acc + img.loadTime, 0) : undefined}
            previous={baseline?.images?.length ? baseline.images.reduce((acc, img) => acc + img.loadTime, 0) : undefined}
            unit="ms"
            isImprovement={true}
          />
        </div>

        {/* Charts and Cache Status */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '24px',
          marginBottom: '32px'
        }}>
          <PerformanceChart data={chartData} />
          <CacheStatusCard 
            cacheHit={data?.cacheHit}
            transferSize={data?.transferSize}
            decodedBodySize={data?.decodedBodySize}
          />
        </div>

        {/* API Loading Test */}
        <div style={{ marginBottom: '32px' }}>
          <ApiLoader onApiLoaded={handleApiLoaded} autoLoadTrigger={autoLoadTrigger} />
        </div>

        {/* Image Loading Test */}
        <div style={{ marginBottom: '32px' }}>
          <ImageLoader onImageLoaded={handleImageLoaded} autoLoadTrigger={autoLoadTrigger} />
        </div>

        {/* Image Statistics */}
        {images.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <ImageStats 
              currentImages={images} 
              previousImages={baseline?.images || []} 
            />
          </div>
        )}

        {/* Cache Strategy Demo */}
        <div style={{ marginBottom: '32px' }}>
          <CacheStrategyDemo />
        </div>

        {/* Cache Strategies Explained */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          {/* HTTP Cache */}
          <div style={{
            backgroundColor: 'rgba(139, 92, 246, 0.05)',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <HardDrive size={20} color="#8b5cf6" />
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#8b5cf6',
                margin: '0'
              }}>
                HTTP Cache
              </h4>
            </div>
            <p style={{
              fontSize: '13px',
              color: '#d1d5db',
              lineHeight: '1.6',
              margin: '0'
            }}>
              Navegador/CDN com <code style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>Cache-Control</code>.
              Detectado por <strong>transferSize = 0</strong> e headers <code>Age</code>.
            </p>
          </div>

          {/* Service Worker */}
          <div style={{
            backgroundColor: 'rgba(16, 185, 129, 0.05)',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <Layers size={20} color="#10b981" />
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#10b981',
                margin: '0'
              }}>
                Service Worker
              </h4>
            </div>
            <p style={{
              fontSize: '13px',
              color: '#d1d5db',
              lineHeight: '1.6',
              margin: '0'
            }}>
              Cache Storage com <strong>CacheFirst</strong>. Controla estratégia por rota.
              Funciona <strong>offline</strong> e permite <code>StaleWhileRevalidate</code>.
            </p>
          </div>

          {/* IndexedDB */}
          <div style={{
            backgroundColor: 'rgba(59, 130, 246, 0.05)',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <Database size={20} color="#3b82f6" />
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#3b82f6',
                margin: '0'
              }}>
                IndexedDB
              </h4>
            </div>
            <p style={{
              fontSize: '13px',
              color: '#d1d5db',
              lineHeight: '1.6',
              margin: '0'
            }}>
              Dados normalizados com <strong>TTL próprio</strong>. Renderiza do IDB + atualiza em background.
              Ideal para catálogos e dados estruturados.
            </p>
          </div>

          {/* Memory LRU */}
          <div style={{
            backgroundColor: 'rgba(251, 191, 36, 0.05)',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid rgba(251, 191, 36, 0.2)',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <Zap size={20} color="#fbbf24" />
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#fbbf24',
                margin: '0'
              }}>
                Memory (LRU)
              </h4>
            </div>
            <p style={{
              fontSize: '13px',
              color: '#d1d5db',
              lineHeight: '1.6',
              margin: '0'
            }}>
              Cache em memória para <strong>mesma sessão</strong>. Latência ~0ms.
              Evita refetch repetido. Some ao fechar aba (temporário).
            </p>
          </div>

          {/* localStorage */}
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.05)',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <Clock size={20} color="#ef4444" />
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#ef4444',
                margin: '0'
              }}>
                localStorage
              </h4>
            </div>
            <p style={{
              fontSize: '13px',
              color: '#d1d5db',
              lineHeight: '1.6',
              margin: '0'
            }}>
              Métricas e <strong>baseline</strong> (comparativo frio vs quente).
              ⚠️ Não guardar tokens sensíveis. Apenas flags/telemetria.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

