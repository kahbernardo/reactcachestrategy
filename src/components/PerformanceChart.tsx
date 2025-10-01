import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ChartData {
  name: string;
  current: number;
  previous: number;
  improvement: number;
}

interface PerformanceChartProps {
  data: ChartData[];
}

export const PerformanceChart: React.FC<PerformanceChartProps> = ({ data }) => {
  const chartData = data.map(item => ({
    name: item.name,
    'Atual': item.current || 0,
    'Anterior': item.previous || 0,
    improvement: item.improvement || 0
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '8px',
          padding: '12px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          color: '#f1f5f9'
        }}>
          <p style={{ margin: '0 0 8px 0', fontWeight: '600', color: '#e2e8f0' }}>
            {label}
          </p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ margin: '4px 0', fontSize: '14px' }}>
              <span style={{ 
                color: entry.color, 
                fontWeight: '500',
                marginRight: '8px'
              }}>
                ●
              </span>
              {entry.dataKey}: <span style={{ fontWeight: '600' }}>{entry.value.toFixed(0)}ms</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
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
          Comparativo de Performance
        </h3>
          <p style={{
            fontSize: '14px',
            color: '#94a3b8',
            margin: '0'
          }}>
            Comparação entre navegação atual e baseline (primeira navegação)
          </p>
      </div>
      
      <div style={{ height: '320px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={chartData} 
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
            barCategoryGap="20%"
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#334155" 
              opacity={0.3}
            />
            <XAxis 
              dataKey="name" 
              stroke="#94a3b8"
              fontSize={12}
              fontWeight="500"
              tick={{ fill: '#e2e8f0' }}
              axisLine={{ stroke: '#475569' }}
              tickLine={{ stroke: '#475569' }}
            />
            <YAxis 
              stroke="#94a3b8" 
              fontSize={12}
              fontWeight="500"
              tick={{ fill: '#e2e8f0' }}
              axisLine={{ stroke: '#475569' }}
              tickLine={{ stroke: '#475569' }}
              label={{ 
                value: 'Tempo (ms)', 
                angle: -90, 
                position: 'insideLeft',
                style: { textAnchor: 'middle', fill: '#94a3b8' }
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ 
                paddingTop: '20px',
                color: '#e2e8f0',
                fontSize: '14px'
              }}
            />
            <Bar 
              dataKey="Anterior" 
              fill="#ef4444" 
              radius={[4, 4, 0, 0]}
              name="Baseline (1ª navegação)"
              stroke="#dc2626"
              strokeWidth={1}
            />
            <Bar 
              dataKey="Atual" 
              fill="#10b981" 
              radius={[4, 4, 0, 0]}
              name="Navegação Atual (com cache)"
              stroke="#059669"
              strokeWidth={1}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
