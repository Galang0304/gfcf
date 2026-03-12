import React, { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { api } from '../api';

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const ProgressChart: React.FC = () => {
  const [entries, setEntries] = useState<any[]>([]);

  useEffect(() => {
    api.getJournal().then(setEntries).catch(console.error);
  }, []);

  const progressData = useMemo(() => {
    const today = new Date();
    const days: { name: string; score: number; date: string }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const dayEntries = entries.filter(e => e.date === dateStr);
      const total = dayEntries.length;
      const compliant = dayEntries.filter(e => e.isCompliant).length;
      const score = total > 0 ? Math.round((compliant / total) * 100) : 0;
      days.push({ name: DAY_NAMES[d.getDay()], score, date: `${d.getDate()}/${d.getMonth() + 1}` });
    }

    return days;
  }, [entries]);

  const hasData = entries.some(e => {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 6);
    const parts = e.date?.split('/');
    if (!parts || parts.length !== 3) return false;
    const entryDate = new Date(+parts[2], +parts[1] - 1, +parts[0]);
    return entryDate >= weekAgo && entryDate <= today;
  });

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 h-64 w-full">
      <h3 className="font-bold text-lg text-slate-800 mb-4">Kepatuhan Mingguan</h3>
      {!hasData ? (
        <div className="flex items-center justify-center h-[80%] text-slate-400 text-sm text-center">
          Belum ada data jurnal 7 hari terakhir
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="80%">
          <BarChart data={progressData}>
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: '#64748b' }} 
            />
            <YAxis hide />
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(value: number) => [`${value}%`, 'Kepatuhan']}
            />
            <Bar dataKey="score" radius={[4, 4, 0, 0]}>
              {progressData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.score >= 80 ? '#10b981' : entry.score > 0 ? '#fbbf24' : '#e2e8f0'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};