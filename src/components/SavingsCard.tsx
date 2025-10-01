import React from 'react';
import { Zap, HardDrive, Leaf, TrendingDown, DollarSign } from 'lucide-react';

interface SavingsCardProps {
  timeSavedPerLoad: number;
  totalTimeSaved: number;
  dataSavedBytes: number;
  co2SavedGrams: number;
  cacheHitRate: number;
  loadCount: number;
}

export const SavingsCard: React.FC<SavingsCardProps> = ({
  timeSavedPerLoad,
  totalTimeSaved,
  dataSavedBytes,
  co2SavedGrams,
  cacheHitRate,
  loadCount
}) => {
  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes.toFixed(0)}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  };

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  // Estimativa de custo (assumindo $0.10 por GB de transferência)
  const costSaved = (dataSavedBytes / 1024 / 1024 / 1024) * 0.10;

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(6, 182, 212, 0.15) 100%)',
      borderRadius: '20px',
      padding: '32px',
      border: '2px solid rgba(16, 185, 129, 0.3)',
      backdropFilter: 'blur(10px)',
      boxShadow: '0 8px 32px rgba(16, 185, 129, 0.2)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background pattern */}
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: '50%',
        height: '100%',
        background: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.1) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />
      
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            padding: '12px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)'
          }}>
            <TrendingDown size={32} color="#ffffff" />
          </div>
          <div>
            <h3 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#ffffff',
              margin: '0 0 4px 0',
              textShadow: '0 2px 10px rgba(16, 185, 129, 0.3)'
            }}>
              💰 Economia com Cache
            </h3>
            <p style={{
              fontSize: '16px',
              color: '#d1d5db',
              margin: '0'
            }}>
              Benefícios acumulados após <strong style={{ color: '#10b981' }}>{loadCount}</strong> {loadCount === 1 ? 'carregamento' : 'carregamentos'}
            </p>
          </div>
        </div>
        
        {/* Badge de destaque */}
        <div style={{
          padding: '8px 16px',
          backgroundColor: 'rgba(16, 185, 129, 0.2)',
          borderRadius: '20px',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          fontSize: '14px',
          fontWeight: '600',
          color: '#10b981'
        }}>
          {cacheHitRate.toFixed(0)}% Cache Hit
        </div>
      </div>

      {/* Grid de estatísticas */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '16px',
        marginBottom: '20px',
        position: 'relative',
        zIndex: 1
      }}>
        {/* Tempo economizado por carga */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.1) 100%)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          boxShadow: '0 4px 14px rgba(16, 185, 129, 0.15)',
          transition: 'transform 0.2s ease',
          cursor: 'pointer'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(16, 185, 129, 0.25)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 14px rgba(16, 185, 129, 0.15)';
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px'
          }}>
            <Zap size={18} color="#10b981" />
            <span style={{
              fontSize: '13px',
              color: '#d1d5db',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Por Carregamento
            </span>
          </div>
          <div style={{
            fontSize: '32px',
            fontWeight: '700',
            color: '#10b981',
            marginBottom: '4px',
            textShadow: '0 2px 10px rgba(16, 185, 129, 0.3)'
          }}>
            {formatTime(timeSavedPerLoad)}
          </div>
          <div style={{
            fontSize: '12px',
            color: '#94a3b8',
            fontWeight: '500'
          }}>
            economizados ⚡
          </div>
        </div>

        {/* Tempo total economizado */}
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
              color: '#94a3b8',
              fontWeight: '500'
            }}>
              Tempo Total
            </span>
          </div>
          <div style={{
            fontSize: '22px',
            fontWeight: '700',
            color: '#fbbf24',
            marginBottom: '2px'
          }}>
            {formatTime(totalTimeSaved)}
          </div>
          <div style={{
            fontSize: '11px',
            color: '#6b7280'
          }}>
            economizados
          </div>
        </div>

        {/* Dados economizados */}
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
            <HardDrive size={16} color="#3b82f6" />
            <span style={{
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: '500'
            }}>
              Banda
            </span>
          </div>
          <div style={{
            fontSize: '22px',
            fontWeight: '700',
            color: '#3b82f6',
            marginBottom: '2px'
          }}>
            {formatBytes(dataSavedBytes)}
          </div>
          <div style={{
            fontSize: '11px',
            color: '#6b7280'
          }}>
            não transferidos
          </div>
        </div>

        {/* CO2 economizado */}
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
            <Leaf size={16} color="#22c55e" />
            <span style={{
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: '500'
            }}>
              CO₂ Evitado
            </span>
          </div>
          <div style={{
            fontSize: '22px',
            fontWeight: '700',
            color: '#22c55e',
            marginBottom: '2px'
          }}>
            {co2SavedGrams.toFixed(1)}g
          </div>
          <div style={{
            fontSize: '11px',
            color: '#6b7280'
          }}>
            emissões
          </div>
        </div>

        {/* Custo economizado */}
        {costSaved > 0.001 && (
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
              <DollarSign size={16} color="#8b5cf6" />
              <span style={{
                fontSize: '12px',
                color: '#94a3b8',
                fontWeight: '500'
              }}>
                Custo Evitado
              </span>
            </div>
            <div style={{
              fontSize: '22px',
              fontWeight: '700',
              color: '#8b5cf6',
              marginBottom: '2px'
            }}>
              ${costSaved.toFixed(3)}
            </div>
            <div style={{
              fontSize: '11px',
              color: '#6b7280'
            }}>
              em transferência
            </div>
          </div>
        )}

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
            <TrendingDown size={16} color="#f59e0b" />
            <span style={{
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: '500'
            }}>
              Taxa de Cache
            </span>
          </div>
          <div style={{
            fontSize: '22px',
            fontWeight: '700',
            color: '#f59e0b',
            marginBottom: '2px'
          }}>
            {cacheHitRate.toFixed(0)}%
          </div>
          <div style={{
            fontSize: '11px',
            color: '#6b7280'
          }}>
            hits
          </div>
        </div>
      </div>

      {/* Resumo explicativo - DESTAQUE */}
      <div style={{
        padding: '20px',
        background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.2) 100%)',
        borderRadius: '12px',
        border: '1px solid rgba(16, 185, 129, 0.2)',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{
          fontSize: '14px',
          color: '#e2e8f0',
          lineHeight: '1.8'
        }}>
          <div style={{
            fontSize: '16px',
            fontWeight: '700',
            color: '#10b981',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            💡 Impacto Real em Produção
          </div>
          
          {cacheHitRate > 80 ? (
            <div style={{ display: 'grid', gap: '8px' }}>
              <p style={{ margin: '0' }}>
                ✅ Com <strong style={{ color: '#10b981' }}>{cacheHitRate.toFixed(0)}%</strong> de cache hits, 
                você economiza <strong style={{ color: '#fbbf24' }}>{formatTime(timeSavedPerLoad)}</strong> por carregamento!
              </p>
              <div style={{
                padding: '12px',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderRadius: '8px',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                marginTop: '8px'
              }}>
                <p style={{ margin: '0 0 8px 0', fontWeight: '600', color: '#10b981' }}>
                  📊 Projeção para 1.000 usuários/dia:
                </p>
                <ul style={{ margin: '0', paddingLeft: '20px', display: 'grid', gap: '4px' }}>
                  <li><strong>{formatTime(timeSavedPerLoad * 1000)}</strong> economizados diariamente</li>
                  <li><strong>{formatBytes(dataSavedBytes * 1000 / loadCount)}</strong> de banda economizada/dia</li>
                  <li><strong>{(co2SavedGrams * 1000 / loadCount).toFixed(0)}g</strong> de CO₂ evitado/dia</li>
                  <li><strong>{((costSaved * 1000 / loadCount) * 30).toFixed(2)} USD/mês</strong> de economia em transferência</li>
                </ul>
              </div>
              <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#94a3b8', fontStyle: 'italic' }}>
                🌱 Cache PWA não apenas melhora UX, mas também reduz custos e impacto ambiental!
              </p>
            </div>
          ) : cacheHitRate > 50 ? (
            <>
              ⚡ Bom progresso! Com <strong>{cacheHitRate.toFixed(0)}%</strong> de cache, você já economiza{' '}
              <strong>{formatTime(timeSavedPerLoad)}</strong>. Recarregue mais vezes para aumentar o impacto!
            </>
          ) : (
            <>
              🚀 Primeira navegação detectada! Cache ainda está sendo populado. 
              Clique em <strong>"Salvar como Baseline"</strong> e depois recarregue a página para ver a mágica acontecer!
            </>
          )}
        </div>
      </div>
    </div>
  );
};
