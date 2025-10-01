import React from 'react';
import { RotateCcw, Trash2, Zap, RefreshCw } from 'lucide-react';

interface ActionButtonsProps {
  onReload: () => void;
  onClearCache: () => void;
  isLoading?: boolean;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ 
  onReload, 
  onClearCache, 
  isLoading = false 
}) => {
  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '16px',
      alignItems: 'center'
    }}>
      <button
        onClick={onReload}
        disabled={isLoading}
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
          padding: '12px 24px',
          color: '#ffffff',
          fontWeight: '600',
          fontSize: '14px',
          border: 'none',
          cursor: isLoading ? 'not-allowed' : 'pointer',
          opacity: isLoading ? 0.5 : 1,
          transition: 'all 0.2s ease',
          boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
        onMouseEnter={(e) => {
          if (!isLoading) {
            e.currentTarget.style.background = 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)';
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(37, 99, 235, 0.4)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isLoading) {
            e.currentTarget.style.background = 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 14px rgba(37, 99, 235, 0.3)';
          }
        }}
      >
        {isLoading ? (
          <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite' }} />
        ) : (
          <RotateCcw size={20} />
        )}
        <span>Atualizar App (com cache)</span>
      </button>
      
      <button
        onClick={onClearCache}
        disabled={isLoading}
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
          padding: '12px 24px',
          color: '#ffffff',
          fontWeight: '600',
          fontSize: '14px',
          border: 'none',
          cursor: isLoading ? 'not-allowed' : 'pointer',
          opacity: isLoading ? 0.5 : 1,
          transition: 'all 0.2s ease',
          boxShadow: '0 4px 14px rgba(220, 38, 38, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
        onMouseEnter={(e) => {
          if (!isLoading) {
            e.currentTarget.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(220, 38, 38, 0.4)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isLoading) {
            e.currentTarget.style.background = 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 14px rgba(220, 38, 38, 0.3)';
          }
        }}
      >
        <Trash2 size={20} />
        <span>Limpar Caches</span>
      </button>
      
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 16px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)'
      }}>
        <Zap size={16} color="#fbbf24" />
        <span style={{
          fontSize: '14px',
          color: '#d1d5db',
          fontWeight: '500'
        }}>
          {isLoading ? 'Processando...' : 'PWA Ativo'}
        </span>
      </div>
    </div>
  );
};
