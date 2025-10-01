import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  title: string;
  current?: number | string;
  previous?: number | string;
  unit?: string;
  isImprovement?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  current, 
  previous, 
  unit = 'ms',
  isImprovement 
}) => {
  const formatValue = (value?: number | string) => {
    if (value == null) return '—';
    if (typeof value === 'string') return value;
    return `${value.toFixed(0)}${unit}`;
  };

  const delta = typeof current === 'number' && typeof previous === 'number' 
    ? current - previous 
    : undefined;

  const getTrendIcon = () => {
    if (delta == null) return <Minus size={16} color="#6b7280" />;
    if (isImprovement ? delta < 0 : delta < 0) {
      return <TrendingDown size={16} color="#ef4444" />;
    }
    return <TrendingUp size={16} color="#10b981" />;
  };

  const getTrendColor = () => {
    if (delta == null) return '#6b7280';
    if (isImprovement ? delta < 0 : delta < 0) {
      return '#ef4444';
    }
    return '#10b981';
  };

  const getTrendBgColor = () => {
    if (delta == null) return 'rgba(107, 114, 128, 0.1)';
    if (isImprovement ? delta < 0 : delta < 0) {
      return 'rgba(239, 68, 68, 0.1)';
    }
    return 'rgba(16, 185, 129, 0.1)';
  };

  return (
    <div style={{
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '12px',
      padding: '20px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      transition: 'all 0.2s ease',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
      e.currentTarget.style.transform = 'translateY(-2px)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
      e.currentTarget.style.transform = 'translateY(0)';
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px'
      }}>
        <h4 style={{
          fontSize: '14px',
          fontWeight: '500',
          color: '#d1d5db',
          margin: '0'
        }}>
          {title}
        </h4>
        <div style={{
          padding: '4px',
          borderRadius: '6px',
          backgroundColor: getTrendBgColor(),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {getTrendIcon()}
        </div>
      </div>
      
      <div style={{ marginBottom: '12px' }}>
        <div style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#ffffff',
          lineHeight: '1.2',
          margin: '0 0 4px 0'
        }}>
          {formatValue(current)}
        </div>
        
        {previous != null && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px'
          }}>
            <span style={{ color: '#9ca3af' }}>
              Baseline: {formatValue(previous)}
            </span>
            {delta != null && (
              <span style={{
                fontWeight: '600',
                color: getTrendColor(),
                backgroundColor: getTrendBgColor(),
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: '11px'
              }}>
                {delta > 0 ? '+' : ''}{delta.toFixed(0)}{unit}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Progress bar */}
      {previous != null && current != null && typeof current === 'number' && typeof previous === 'number' && (
        <div style={{
          width: '100%',
          height: '4px',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '2px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: '100%',
            height: '100%',
            backgroundColor: getTrendColor(),
            borderRadius: '2px',
            transform: `scaleX(${Math.min(Math.abs(delta || 0) / Math.max(current, previous), 1)})`,
            transformOrigin: 'left',
            transition: 'transform 0.3s ease'
          }} />
        </div>
      )}
    </div>
  );
};
