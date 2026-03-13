
import React, { useState, useEffect, useMemo } from 'react';
import { JournalEntry } from '../types';
import { api } from '../api';
import { Plus, ClipboardList, Trash2, Smile, AlertCircle, Calendar as CalendarIcon, ChevronDown, ChevronUp, CalendarPlus, Download, FileText, Tag, Link as LinkIcon, Activity, ChevronRight, BarChart3, TrendingUp, BrainCircuit, Moon, Clock, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip, CartesianGrid } from 'recharts';

const BEHAVIOR_TAGS = ['Tantrum', 'Fokus', 'Tenang', 'Agresif', 'Hiperaktif', 'Kontak Mata Bagus', 'Stereotipik'];
const PHYSICAL_TAGS = ['Normal', 'Diare', 'Kembung', 'Sembelit', 'Ruam', 'Gatal', 'Tidur Nyenyak', 'Lemas'];
const SLEEP_QUALITY_TAGS = ['Sangat Nyenyak', 'Nyenyak', 'Gelisah', 'Sering Terbangun', 'Susah Tidur'];
const DEVIATION_REASONS = ['Acara Keluarga', 'Anak Menangis/Tantrum', 'Tidak Ada Bahan', 'Lupa/Khilaf', 'Pemberian Orang Lain', 'Eksperimen Menu'];

export const DailyJournal: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [showExport, setShowExport] = useState(false);
  const [showTrends, setShowTrends] = useState(false);
  const [showAdvancedFood, setShowAdvancedFood] = useState(false);
  const [showSleepSection, setShowSleepSection] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  
  const [newEntry, setNewEntry] = useState<Partial<JournalEntry>>({
    mealType: 'Pagi',
    food: '',
    isCompliant: true,
    deviationReason: '',
    behavior: '',
    physical: '',
    nutrition: { protein: '', carbs: '', fats: '' },
    recipeLink: '',
    sleep: { duration: '', quality: '', notes: '' }
  });

  useEffect(() => {
    api.getJournal().then(setEntries).catch(console.error);
  }, []);

  const trendData = useMemo(() => {
    const behaviorCounts: Record<string, number> = {};
    const physicalCounts: Record<string, number> = {};
    const deviationCounts: Record<string, number> = {};

    entries.forEach(entry => {
      if (entry.behavior) {
        entry.behavior.split(',').forEach(term => {
          const t = term.trim();
          if (t) behaviorCounts[t] = (behaviorCounts[t] || 0) + 1;
        });
      }
      if (entry.physical) {
        entry.physical.split(',').forEach(term => {
          const t = term.trim();
          if (t) physicalCounts[t] = (physicalCounts[t] || 0) + 1;
        });
      }
      if (!entry.isCompliant && entry.deviationReason) {
        const r = entry.deviationReason;
        deviationCounts[r] = (deviationCounts[r] || 0) + 1;
      }
    });

    const sortAndLimit = (counts: Record<string, number>) => 
      Object.entries(counts)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 6);

    return {
      behavior: sortAndLimit(behaviorCounts),
      physical: sortAndLimit(physicalCounts),
      deviation: sortAndLimit(deviationCounts)
    };
  }, [entries]);

  const addEntry = async () => {
    if (!newEntry.food && !newEntry.sleep?.duration) return;
    const [y, m, d] = selectedDate.split('-');
    const payload = {
      date: `${d}/${m}/${y}`,
      mealType: newEntry.mealType as any,
      food: newEntry.food || '',
      isCompliant: newEntry.isCompliant ?? true,
      deviationReason: newEntry.isCompliant ? '' : newEntry.deviationReason,
      behavior: newEntry.behavior || '',
      physical: newEntry.physical || '',
      nutrition: newEntry.nutrition,
      recipeLink: newEntry.recipeLink,
      sleep: newEntry.sleep
    };
    try {
      const entry = await api.createJournal(payload);
      setEntries([entry, ...entries]);
    } catch (e) { console.error(e); }
    setShowForm(false);
    setShowAdvancedFood(false);
    setShowSleepSection(false);
    setSelectedDate(new Date().toISOString().split('T')[0]);
    setNewEntry({ 
      mealType: 'Pagi', 
      food: '', 
      isCompliant: true,
      deviationReason: '',
      behavior: '', 
      physical: '', 
      nutrition: { protein: '', carbs: '', fats: '' },
      recipeLink: '',
      sleep: { duration: '', quality: '', notes: '' }
    });
  };

  const removeEntry = async (id: string) => {
    if (window.confirm('Hapus entri ini?')) {
      try {
        await api.deleteJournal(id);
        setEntries(entries.filter(e => e.id !== id));
      } catch (e) { console.error(e); }
    }
  };

  const handleTagClick = (field: 'behavior' | 'physical' | 'deviationReason', tag: string) => {
    if (field === 'deviationReason') {
      setNewEntry({ ...newEntry, deviationReason: tag });
      return;
    }
    const currentVal = (newEntry as any)[field] || '';
    if (currentVal.includes(tag)) return;
    const newVal = currentVal ? `${currentVal}, ${tag}` : tag;
    setNewEntry({ ...newEntry, [field]: newVal });
  };

  const groupedEntries = entries.reduce((groups: { [key: string]: JournalEntry[] }, entry) => {
    const date = entry.date;
    if (!groups[date]) groups[date] = [];
    groups[date].push(entry);
    return groups;
  }, {});

  const sortedDates = Object.keys(groupedEntries).sort((a, b) => {
    const dateA = new Date(a.split('/').reverse().join('-')).getTime();
    const dateB = new Date(b.split('/').reverse().join('-')).getTime();
    return dateB - dateA;
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-emerald-600" />
          Jurnal Harian GFCF
        </h3>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowTrends(!showTrends)}
            title="Analisis Tren"
            className={`p-2 rounded-full shadow-md transition-all ${showTrends ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-400 border border-slate-100'}`}
          >
            <TrendingUp className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setShowExport(!showExport)}
            title="Ekspor Data"
            className={`p-2 rounded-full shadow-md transition-all ${showExport ? 'bg-blue-100 text-blue-700' : 'bg-white text-slate-400 border border-slate-100'}`}
          >
            <Download className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setShowForm(!showForm)}
            className={`p-2 rounded-full shadow-lg transition-all ${showForm ? 'bg-slate-200 text-slate-600' : 'bg-emerald-600 text-white'}`}
          >
            <Plus className={`w-5 h-5 transition-transform ${showForm ? 'rotate-45' : ''}`} />
          </button>
        </div>
      </div>

      {showTrends && (
        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-xl space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-2 border-b border-emerald-50 pb-3">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <div>
              <h4 className="text-sm font-bold text-slate-800 leading-tight">Analisis Tren & Pola</h4>
              <p className="text-[10px] text-slate-400 font-medium">Berdasarkan {entries.length} entri jurnal</p>
            </div>
          </div>

          <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-3">
              <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" /> Alasan Penyimpangan
              </span>
              <div className="h-40 w-full bg-slate-50 rounded-xl p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData.deviation} layout="vertical" margin={{ left: 40, right: 20 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 'bold', fill: '#64748b' }} width={80} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ fontSize: '10px', borderRadius: '8px', border: 'none' }} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12} fill="#f59e0b" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1.5">
                <BrainCircuit className="w-3.5 h-3.5" /> Frekuensi Perilaku
              </span>
              <div className="h-40 w-full bg-slate-50 rounded-xl p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData.behavior} layout="vertical" margin={{ left: 40, right: 20 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 'bold', fill: '#64748b' }} width={80} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ fontSize: '10px', borderRadius: '8px', border: 'none' }} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12} fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" /> Kondisi Fisik
              </span>
              <div className="h-40 w-full bg-slate-50 rounded-xl p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData.physical} layout="vertical" margin={{ left: 40, right: 20 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 'bold', fill: '#64748b' }} width={80} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ fontSize: '10px', borderRadius: '8px', border: 'none' }} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12} fill="#f43f5e" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {showExport && (
        <div className="bg-white p-5 rounded-2xl border border-blue-100 shadow-xl space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-2 border-b border-blue-50 pb-3">
            <Download className="w-5 h-5 text-blue-600" />
            <div>
              <h4 className="text-sm font-bold text-slate-800 leading-tight">Ekspor Data Jurnal</h4>
              <p className="text-[10px] text-slate-400 font-medium">Download dalam format CSV</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase mb-1 block">Dari Tanggal</label>
              <input type="date" className="w-full p-2.5 text-sm border border-slate-200 rounded-xl outline-none bg-slate-50" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase mb-1 block">Sampai Tanggal</label>
              <input type="date" className="w-full p-2.5 text-sm border border-slate-200 rounded-xl outline-none bg-slate-50" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
          </div>
          <button
            onClick={() => {
              const filtered = entries.filter(e => {
                const d = e.date.split('/').reverse().join('-');
                if (startDate && d < startDate) return false;
                if (endDate && d > endDate) return false;
                return true;
              });
              const header = 'Tanggal,Waktu Makan,Makanan,Patuh GFCF,Alasan Penyimpangan,Perilaku,Kondisi Fisik,Protein,Karbo,Lemak,Link Resep,Durasi Tidur,Kualitas Tidur,Catatan Tidur';
              const rows = filtered.map(e => [
                e.date, e.mealType, `"${(e.food || '').replace(/"/g, '""')}"`,
                e.isCompliant ? 'Ya' : 'Tidak', `"${(e.deviationReason || '').replace(/"/g, '""')}"`,
                `"${(e.behavior || '').replace(/"/g, '""')}"`, `"${(e.physical || '').replace(/"/g, '""')}"`,
                e.nutrition?.protein || '', e.nutrition?.carbs || '', e.nutrition?.fats || '',
                e.recipeLink || '', e.sleep?.duration || '', e.sleep?.quality || '',
                `"${(e.sleep?.notes || '').replace(/"/g, '""')}"`
              ].join(','));
              const csv = '\uFEFF' + [header, ...rows].join('\n');
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `jurnal-gfcf-${startDate || 'semua'}-${endDate || 'semua'}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-100 active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" /> Download CSV ({entries.filter(e => {
              const d = e.date.split('/').reverse().join('-');
              if (startDate && d < startDate) return false;
              if (endDate && d > endDate) return false;
              return true;
            }).length} entri)
          </button>
        </div>
      )}

      {showForm && (
        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-xl space-y-5 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block flex items-center gap-1"><CalendarIcon className="w-3 h-3" /> Tanggal</label>
              <input type="date" className="w-full p-2.5 text-sm border border-slate-200 rounded-xl outline-none bg-slate-50" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
            </div>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Waktu Makan / Catatan</label>
                <select className="w-full p-2.5 text-sm border border-slate-200 rounded-xl outline-none bg-slate-50" value={newEntry.mealType} onChange={e => setNewEntry({...newEntry, mealType: e.target.value as any})}>
                  <option>Pagi</option><option>Snack Pagi</option><option>Siang</option><option>Snack Sore</option><option>Malam</option>
                </select>
              </div>
              <div className="w-32">
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block text-center">Status Diet</label>
                <button 
                   type="button"
                   onClick={() => setNewEntry({...newEntry, isCompliant: !newEntry.isCompliant})}
                   className={`w-full py-2.5 rounded-xl border text-[11px] font-black uppercase transition-all flex items-center justify-center gap-2 ${newEntry.isCompliant ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-orange-50 border-orange-200 text-orange-600'}`}
                >
                  {newEntry.isCompliant ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {newEntry.isCompliant ? 'Patuh' : 'Melanggar'}
                </button>
              </div>
            </div>

            {!newEntry.isCompliant && (
              <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 animate-in zoom-in-95 duration-200">
                <label className="text-[10px] font-bold text-orange-700 uppercase mb-2 block flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" /> Mengapa ada penyimpangan? (Sifat Kejujuran)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {DEVIATION_REASONS.map(reason => (
                    <button 
                      key={reason} 
                      onClick={() => handleTagClick('deviationReason', reason)} 
                      className={`text-[9px] font-bold px-2.5 py-1 rounded-full border transition-all ${newEntry.deviationReason === reason ? 'bg-orange-600 border-orange-600 text-white' : 'bg-white border-orange-200 text-orange-600 hover:bg-orange-100'}`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
                <input 
                  placeholder="Catatan tambahan kejujuran..." 
                  className="w-full p-2.5 text-sm border border-orange-200 rounded-lg outline-none bg-white focus:ring-2 focus:ring-orange-400" 
                  value={newEntry.deviationReason} 
                  onChange={e => setNewEntry({...newEntry, deviationReason: e.target.value})} 
                />
                <p className="text-[9px] text-orange-600/70 mt-2 italic leading-tight">
                  "Sifat jujur (Siddiq) mempermudah evaluasi untuk kebaikan ananda ke depannya."
                </p>
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Makanan & Minuman</label>
              <input placeholder="Misal: Nasi putih + Telur dadar" className="w-full p-2.5 text-sm border border-slate-200 rounded-xl outline-none" value={newEntry.food} onChange={e => setNewEntry({...newEntry, food: e.target.value})} />
              <div className="flex gap-4">
                <button type="button" onClick={() => setShowAdvancedFood(!showAdvancedFood)} className="text-[10px] font-bold text-emerald-600 flex items-center gap-1 hover:text-emerald-700">
                  <ChevronRight className={`w-3 h-3 transition-transform ${showAdvancedFood ? 'rotate-90' : ''}`} />
                  Detail Nutrisi
                </button>
                <button type="button" onClick={() => setShowSleepSection(!showSleepSection)} className="text-[10px] font-bold text-indigo-600 flex items-center gap-1 hover:text-indigo-700">
                  <Moon className={`w-3 h-3 transition-transform ${showSleepSection ? 'rotate-90' : ''}`} />
                  Catatan Tidur
                </button>
              </div>

              {showAdvancedFood && (
                <div className="bg-slate-50 p-3 rounded-xl space-y-4 border border-slate-100 animate-in fade-in duration-200">
                  <div className="grid grid-cols-3 gap-2">
                    {['protein', 'carbs', 'fats'].map(nut => (
                      <div key={nut}>
                        <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">{nut === 'carbs' ? 'Karbo' : nut}</label>
                        <input type="number" placeholder="g" className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none" value={(newEntry.nutrition as any)?.[nut]} onChange={e => setNewEntry({...newEntry, nutrition: {...newEntry.nutrition, [nut]: e.target.value}})} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1"><Smile className="w-3 h-3" /> Respon Perilaku (Bab 2: Gut-Brain Axis)</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {BEHAVIOR_TAGS.map(tag => (
                  <button key={tag} onClick={() => handleTagClick('behavior', tag)} className="text-[9px] font-bold px-2 py-1 bg-slate-100 text-slate-600 rounded-full hover:bg-emerald-100 transition-colors">+ {tag}</button>
                ))}
              </div>
              <input placeholder="Tambah catatan perilaku..." className="w-full p-2.5 text-sm border border-slate-200 rounded-xl outline-none" value={newEntry.behavior} onChange={e => setNewEntry({...newEntry, behavior: e.target.value})} />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Kondisi Fisik</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {PHYSICAL_TAGS.map(tag => (
                  <button key={tag} onClick={() => handleTagClick('physical', tag)} className="text-[9px] font-bold px-2 py-1 bg-slate-100 text-slate-600 rounded-full hover:bg-orange-100 transition-colors">+ {tag}</button>
                ))}
              </div>
              <input placeholder="Tambah catatan fisik..." className="w-full p-2.5 text-sm border border-slate-200 rounded-xl outline-none" value={newEntry.physical} onChange={e => setNewEntry({...newEntry, physical: e.target.value})} />
            </div>
          </div>
          <button onClick={addEntry} className="w-full bg-emerald-600 text-white py-3.5 rounded-xl text-sm font-bold shadow-lg active:scale-[0.98] transition-all">Simpan Entri Jurnal</button>
        </div>
      )}

      <div className="space-y-6">
        <button onClick={() => setShowHistory(!showHistory)} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors w-full">
          <div className="h-px bg-slate-200 flex-1"></div>
          <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
            {showHistory ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />} Riwayat Jurnal
          </span>
          <div className="h-px bg-slate-200 flex-1"></div>
        </button>

        {showHistory && (
          <div className="space-y-6">
            {entries.length === 0 ? (
              <div className="text-center py-12 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
                <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm font-medium">Belum ada riwayat jurnal</p>
              </div>
            ) : (
              sortedDates.map(date => (
                <div key={date} className="space-y-3">
                  <div className="flex items-center gap-2 sticky top-[80px] bg-slate-50/90 backdrop-blur-sm py-1.5 z-10 border-b border-slate-100 mb-1">
                    <CalendarIcon className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-xs font-bold text-slate-800">{date}</span>
                  </div>
                  <div className="space-y-3">
                    {groupedEntries[date].map(entry => (
                      <div key={entry.id} className={`bg-white p-4 rounded-2xl border shadow-sm hover:shadow-md transition-all group relative overflow-hidden ${entry.isCompliant ? 'border-slate-100' : 'border-orange-200'}`}>
                        {!entry.isCompliant && <div className="absolute top-0 right-0 w-16 h-16 bg-orange-100 rounded-bl-full flex items-start justify-end p-2 opacity-50"><ShieldAlert className="w-5 h-5 text-orange-600" /></div>}
                        
                        <div className="flex justify-between items-start mb-2 relative z-10">
                          <div className="flex items-center gap-2">
                             <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full uppercase tracking-tight">{entry.mealType}</span>
                             {!entry.isCompliant && <span className="text-[8px] font-black bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full uppercase">Penyimpangan</span>}
                          </div>
                          <div className="flex gap-1">
                            <button onClick={() => removeEntry(entry.id)} className="p-1 text-slate-300 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                        
                        <div className="mb-3 relative z-10">
                          {entry.food && <p className="text-sm font-bold text-slate-800">{entry.food}</p>}
                          
                          {!entry.isCompliant && entry.deviationReason && (
                            <div className="mt-2 p-2.5 bg-orange-50 rounded-xl border border-orange-100/50 border-l-4 border-l-orange-500">
                              <p className="text-[9px] font-black text-orange-700 uppercase mb-1">Alasan Melanggar Diet:</p>
                              <p className="text-[11px] text-orange-800 font-medium leading-relaxed">{entry.deviationReason}</p>
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-3 border-t border-slate-50 pt-3 mt-3">
                            <div className="flex items-start gap-1.5 min-w-0">
                              <Smile className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <p className="text-[8px] text-slate-400 uppercase font-bold">Respon Perilaku</p>
                                <p className="text-[11px] text-slate-600 truncate font-medium leading-relaxed">{entry.behavior || '-'}</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-1.5 min-w-0">
                              <AlertCircle className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <p className="text-[8px] text-slate-400 uppercase font-bold">Kondisi Fisik</p>
                                <p className="text-[11px] text-slate-600 truncate font-medium leading-relaxed">{entry.physical || '-'}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
