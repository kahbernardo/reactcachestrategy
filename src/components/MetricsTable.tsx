import React from 'react';

type Row = { label: string; current?: number | string; previous?: number | string; delta?: number | string };

function fmt(x?: number | string, unit = 'ms') {
  if (x == null) return '—';
  if (typeof x === 'string') return x;
  return x.toFixed(0) + (unit ? ` ${unit}` : '');
}

export const MetricsTable: React.FC<{ rows: Row[] }>=({ rows })=>{
  return (
    <div className="rounded-2xl shadow p-4 bg-white/5 text-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-slate-300">
            <th className="py-2">Métrica</th>
            <th>Atual</th>
            <th>Anterior</th>
            <th>Δ</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r,i)=>{
            const good = typeof r.delta === 'number' ? (r.delta as number) < 0 : false;
            return (
              <tr key={i} className="border-t border-white/10">
                <td className="py-2">{r.label}</td>
                <td>{fmt(r.current)}</td>
                <td>{fmt(r.previous)}</td>
                <td className={good? 'text-emerald-400':'text-rose-400'}>{fmt(r.delta)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

