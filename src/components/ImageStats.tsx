import React from 'react';
import { Image, Zap, TrendingUp, TrendingDown } from 'lucide-react';
import { ImageMetrics } from '../metrics';

interface ImageStatsProps {
  currentImages: ImageMetrics[];
  previousImages: ImageMetrics[];
}

export const ImageStats: React.FC<ImageStatsProps> = ({ currentImages, previousImages }) => {
  const getImageStats = (images: ImageMetrics[]) => {
    if (images.length === 0) return null;
    
    const totalLoadTime = images.reduce((acc, img) => acc + img.loadTime, 0);
    const cacheHits = images.filter(img => img.cacheHit).length;
    const networkLoads = images.filter(img => !img.cacheHit).length;
    const averageLoadTime = totalLoadTime / images.length;
    
    return {
      totalImages: images.length,
      cacheHits,
      networkLoads,
      averageLoadTime,
      totalLoadTime
    };
  };

  const currentStats = getImageStats(currentImages);
  const previousStats = getImageStats(previousImages);

  if (!currentStats) return null;


  const cacheHitRate = (currentStats.cacheHits / currentStats.totalImages) * 100;
  const previousCacheHitRate = previousStats ? (previousStats.cacheHits / previousStats.totalImages) * 100 : 0;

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
        gap: '12px',
        marginBottom: '20px'
      }}>
        <div style={{
          padding: '8px',
          borderRadius: '8px',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Image size={24} color="#3b82f6" />
        </div>
        <div>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#ffffff',
            margin: '0 0 4px 0'
          }}>
            Estatísticas de Imagens
          </h3>
          <p style={{
            fontSize: '14px',
            color: '#94a3b8',
            margin: '0'
          }}>
            Performance de carregamento de imagens
          </p>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '16px'
      }}>
        {/* Cache Hit Rate */}
        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '8px',
          padding: '16px',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <Zap size={16} color="#10b981" />
            <span style={{
              fontSize: '12px',
              color: '#9ca3af',
              fontWeight: '500'
            }}>
              Cache Hit Rate
            </span>
          </div>
          <div style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#10b981',
            marginBottom: '4px'
          }}>
            {cacheHitRate.toFixed(1)}%
          </div>
          {previousStats && (
            <div style={{
              fontSize: '12px',
              color: previousCacheHitRate < cacheHitRate ? '#10b981' : '#ef4444',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              {previousCacheHitRate < cacheHitRate ? (
                <TrendingUp size={12} />
              ) : (
                <TrendingDown size={12} />
              )}
              {Math.abs(cacheHitRate - previousCacheHitRate).toFixed(1)}%
            </div>
          )}
        </div>

        {/* Average Load Time */}
        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '8px',
          padding: '16px',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <Zap size={16} color="#3b82f6" />
            <span style={{
              fontSize: '12px',
              color: '#9ca3af',
              fontWeight: '500'
            }}>
              Tempo Médio
            </span>
          </div>
          <div style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#3b82f6',
            marginBottom: '4px'
          }}>
            {currentStats.averageLoadTime.toFixed(1)}ms
          </div>
          {previousStats && (
            <div style={{
              fontSize: '12px',
              color: currentStats.averageLoadTime < previousStats.averageLoadTime ? '#10b981' : '#ef4444',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              {currentStats.averageLoadTime < previousStats.averageLoadTime ? (
                <TrendingDown size={12} />
              ) : (
                <TrendingUp size={12} />
              )}
              {Math.abs(currentStats.averageLoadTime - previousStats.averageLoadTime).toFixed(1)}ms
            </div>
          )}
        </div>

        {/* Total Images */}
        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '8px',
          padding: '16px',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <Image size={16} color="#f59e0b" />
            <span style={{
              fontSize: '12px',
              color: '#9ca3af',
              fontWeight: '500'
            }}>
              Total Imagens
            </span>
          </div>
          <div style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#f59e0b',
            marginBottom: '4px'
          }}>
            {currentStats.totalImages}
          </div>
          <div style={{
            fontSize: '12px',
            color: '#9ca3af'
          }}>
            {currentStats.cacheHits} cache, {currentStats.networkLoads} rede
          </div>
        </div>

        {/* Total Load Time */}
        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '8px',
          padding: '16px',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <Zap size={16} color="#8b5cf6" />
            <span style={{
              fontSize: '12px',
              color: '#9ca3af',
              fontWeight: '500'
            }}>
              Tempo Total
            </span>
          </div>
          <div style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#8b5cf6',
            marginBottom: '4px'
          }}>
            {currentStats.totalLoadTime.toFixed(0)}ms
          </div>
          {previousStats && (
            <div style={{
              fontSize: '12px',
              color: currentStats.totalLoadTime < previousStats.totalLoadTime ? '#10b981' : '#ef4444',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              {currentStats.totalLoadTime < previousStats.totalLoadTime ? (
                <TrendingDown size={12} />
              ) : (
                <TrendingUp size={12} />
              )}
              {Math.abs(currentStats.totalLoadTime - previousStats.totalLoadTime).toFixed(0)}ms
            </div>
          )}
        </div>
      </div>

      {/* Performance Summary */}
      <div style={{
        marginTop: '20px',
        padding: '16px',
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.05)'
      }}>
        <div style={{
          fontSize: '14px',
          fontWeight: '600',
          color: '#ffffff',
          marginBottom: '8px'
        }}>
          Resumo de Performance
        </div>
        <div style={{
          fontSize: '12px',
          color: '#d1d5db',
          lineHeight: '1.5'
        }}>
          {cacheHitRate > 80 ? (
            <span style={{ color: '#10b981' }}>
              🚀 Excelente! {cacheHitRate.toFixed(1)}% das imagens vieram do cache, 
              resultando em carregamento {currentStats.averageLoadTime < 50 ? 'muito rápido' : 'rápido'}.
            </span>
          ) : cacheHitRate > 50 ? (
            <span style={{ color: '#f59e0b' }}>
              ⚡ Bom! {cacheHitRate.toFixed(1)}% das imagens vieram do cache. 
              Na próxima visita, mais imagens estarão em cache.
            </span>
          ) : (
            <span style={{ color: '#ef4444' }}>
              📡 Primeira visita detectada! Apenas {cacheHitRate.toFixed(1)}% das imagens vieram do cache. 
              Recarregue a página para ver o impacto do cache.
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
