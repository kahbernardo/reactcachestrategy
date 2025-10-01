import React from 'react';
import { Database, Zap, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface CacheStatusCardProps {
  cacheHit?: boolean;
  transferSize?: number;
  decodedBodySize?: number;
}

export const CacheStatusCard: React.FC<CacheStatusCardProps> = ({ 
  cacheHit, 
  transferSize, 
  decodedBodySize 
}) => {
  const getCacheStatus = () => {
    if (cacheHit) {
      return {
        icon: <CheckCircle size={24} color="#10b981" />,
        status: 'Cache Hit',
        description: 'Dados servidos do cache',
        color: '#10b981',
        bgColor: 'rgba(16, 185, 129, 0.1)',
        borderColor: 'rgba(16, 185, 129, 0.2)'
      };
    }
    
    return {
      icon: <AlertCircle size={24} color="#3b82f6" />,
      status: 'Network',
      description: 'Dados carregados da rede',
      color: '#3b82f6',
      bgColor: 'rgba(59, 130, 246, 0.1)',
      borderColor: 'rgba(59, 130, 246, 0.2)'
    };
  };

  const cacheInfo = getCacheStatus();
  const compressionRatio = transferSize && decodedBodySize 
    ? ((decodedBodySize - transferSize) / decodedBodySize * 100).toFixed(1)
    : null;

  return (
    <div style={{
      borderRadius: '16px',
      padding: '24px',
      border: `1px solid ${cacheInfo.borderColor}`,
      backgroundColor: cacheInfo.bgColor,
      backdropFilter: 'blur(10px)',
      transition: 'all 0.2s ease',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'none';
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
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {cacheInfo.icon}
        </div>
        <div>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: cacheInfo.color,
            margin: '0 0 4px 0'
          }}>
            {cacheInfo.status}
          </h3>
          <p style={{
            fontSize: '14px',
            color: '#94a3b8',
            margin: '0'
          }}>
            {cacheInfo.description}
          </p>
        </div>
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '12px',
        marginBottom: '16px'
      }}>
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
            <Zap size={16} color="#fbbf24" />
            <span style={{
              fontSize: '12px',
              color: '#9ca3af',
              fontWeight: '500'
            }}>
              Transfer Size
            </span>
          </div>
          <div style={{
            fontSize: '18px',
            fontWeight: '700',
            color: '#ffffff'
          }}>
            {transferSize ? `${(transferSize / 1024).toFixed(1)}KB` : '—'}
          </div>
        </div>
        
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
            <Database size={16} color="#3b82f6" />
            <span style={{
              fontSize: '12px',
              color: '#9ca3af',
              fontWeight: '500'
            }}>
              Decoded Size
            </span>
          </div>
          <div style={{
            fontSize: '18px',
            fontWeight: '700',
            color: '#ffffff'
          }}>
            {decodedBodySize ? `${(decodedBodySize / 1024 / 1024).toFixed(1)}MB` : '—'}
          </div>
        </div>
      </div>
      
      {compressionRatio && (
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
            <Clock size={16} color="#a78bfa" />
            <span style={{
              fontSize: '12px',
              color: '#9ca3af',
              fontWeight: '500'
            }}>
              Compressão
            </span>
          </div>
          <div style={{
            fontSize: '18px',
            fontWeight: '700',
            color: '#ffffff'
          }}>
            {compressionRatio}%
          </div>
        </div>
      )}

      {/* Performance indicator */}
      <div style={{
        marginTop: '16px',
        padding: '12px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12px',
          color: '#9ca3af'
        }}>
          <span>Performance</span>
          <span style={{
            color: cacheHit ? '#10b981' : '#f59e0b',
            fontWeight: '600'
          }}>
            {cacheHit ? 'Ótima' : 'Boa'}
          </span>
        </div>
        <div style={{
          width: '100%',
          height: '4px',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '2px',
          marginTop: '8px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: cacheHit ? '100%' : '70%',
            height: '100%',
            backgroundColor: cacheHit ? '#10b981' : '#f59e0b',
            borderRadius: '2px',
            transition: 'width 0.3s ease'
          }} />
        </div>
      </div>
    </div>
  );
};
