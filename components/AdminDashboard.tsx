import React, { useState, useEffect, useMemo, useRef } from 'react';
import { JournalEntry, ChildBiodata } from '../types';
import { api } from '../api';
import { TrendingUp, ClipboardList, Activity, Calendar, User, Search, BrainCircuit, Info, ShieldAlert, ChevronRight, ArrowLeft, Users, BookOpen, Plus, Trash2, Edit3, Upload, FileText, Download, X, Save, Utensils, Sun, Moon, Coffee } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';

export interface ParentSummary {
  id: number;
  name: string;
  email: string;
  child_nickname?: string;
  diagnosis?: string;
}

interface ParentDetail {
  user: { id: number; name: string; email: string };
  biodata: ChildBiodata | null;
  entries: JournalEntry[];
}

export interface DbModule {
  id: number;
  title: string;
  description: string;
  content: string;
  category: string;
  key_takeaway: string;
  pdf_path: string | null;
  created_at: string;
}

export const AdminDashboard: React.FC = () => {
  const [tab, setTab] = useState<'parents' | 'modules' | 'rotation'>('parents');
  const [parents, setParents] = useState<ParentSummary[]>([]);
  const [selectedParent, setSelectedParent] = useState<ParentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Module state
  const [modules, setModules] = useState<DbModule[]>([]);
  const [loadingModules, setLoadingModules] = useState(false);
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [editingModule, setEditingModule] = useState<DbModule | null>(null);

  // Rotation state
  const [rotationParentId, setRotationParentId] = useState<number | null>(null);

  useEffect(() => {
    api.getParents().then(setParents).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab === 'modules' && modules.length === 0) {
      setLoadingModules(true);
      api.getModules().then(setModules).catch(console.error).finally(() => setLoadingModules(false));
    }
  }, [tab]);

  const refreshModules = () => {
    setLoadingModules(true);
    api.getModules().then(setModules).catch(console.error).finally(() => setLoadingModules(false));
  };

  const openParent = async (id: number) => {
    setLoadingDetail(true);
    try {
      const detail = await api.getParentDetail(id);
      setSelectedParent(detail);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const deleteModule = async (id: number) => {
    if (!window.confirm('Hapus modul ini?')) return;
    try {
      await api.deleteModule(id);
      setModules(modules.filter(m => m.id !== id));
    } catch (err) { console.error(err); }
  };

  if (loadingDetail) {
    return <div className="flex items-center justify-center py-20 text-slate-400 text-sm">Memuat data...</div>;
  }

  if (selectedParent) {
    return <ParentDetailView data={selectedParent} onBack={() => setSelectedParent(null)} />;
  }

  if (showModuleForm || editingModule) {
    return (
      <ModuleForm
        module={editingModule}
        onBack={() => { setShowModuleForm(false); setEditingModule(null); }}
        onSaved={() => { setShowModuleForm(false); setEditingModule(null); refreshModules(); }}
      />
    );
  }

  if (rotationParentId !== null) {
    const parent = parents.find(p => p.id === rotationParentId);
    return (
      <RotationEditor
        parentId={rotationParentId}
        parentName={parent?.name || ''}
        childNickname={parent?.child_nickname}
        onBack={() => setRotationParentId(null)}
      />
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" /> Dashboard Admin
        </h2>
        <p className="text-slate-500 text-sm">Kelola data orang tua & modul edukasi.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button onClick={() => setTab('parents')} className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'parents' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'}`}>
          <Users className="w-4 h-4 inline-block mr-1 -mt-0.5" /> Orang Tua
        </button>
        <button onClick={() => setTab('modules')} className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'modules' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'}`}>
          <BookOpen className="w-4 h-4 inline-block mr-1 -mt-0.5" /> Modul
        </button>
        <button onClick={() => setTab('rotation')} className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'rotation' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'}`}>
          <Utensils className="w-4 h-4 inline-block mr-1 -mt-0.5" /> Rotasi
        </button>
      </div>

      {tab === 'parents' && (
        <>
          <div className="bg-indigo-900 p-5 rounded-3xl text-white shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                <Users className="w-6 h-6 text-indigo-300" />
              </div>
              <div>
                <p className="text-2xl font-black">{parents.length}</p>
                <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">Orang Tua Terdaftar</p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-10 text-slate-400 text-sm">Memuat...</div>
          ) : parents.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-400">Belum ada orang tua terdaftar</p>
            </div>
          ) : (
            <div className="space-y-3">
              {parents.map(p => (
                <button
                  key={p.id}
                  onClick={() => openParent(p.id)}
                  className="w-full bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-indigo-300 transition-all text-left group"
                >
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <User className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{p.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{p.email}</p>
                    {p.child_nickname && (
                      <p className="text-[10px] text-emerald-600 font-bold">Anak: {p.child_nickname} {p.diagnosis ? `• ${p.diagnosis}` : ''}</p>
                    )}
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500" />
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'modules' && (
        <>
          <button
            onClick={() => setShowModuleForm(true)}
            className="w-full bg-emerald-600 text-white py-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5" /> Tambah Modul Baru
          </button>

          {loadingModules ? (
            <div className="text-center py-10 text-slate-400 text-sm">Memuat modul...</div>
          ) : modules.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-400">Belum ada modul edukasi</p>
              <p className="text-[10px] text-slate-300 mt-1">Tambah modul untuk ditampilkan ke orang tua</p>
            </div>
          ) : (
            <div className="space-y-3">
              {modules.map(m => (
                <div key={m.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
                      <BookOpen className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{m.title}</p>
                      <p className="text-[10px] text-slate-400 truncate">{m.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full uppercase">{m.category}</span>
                        {m.pdf_path && (
                          <span className="text-[9px] font-black bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                            <FileText className="w-3 h-3" /> PDF
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingModule(m)} className="flex-1 bg-slate-100 text-slate-600 py-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-indigo-100 hover:text-indigo-700 transition-all">
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button onClick={() => deleteModule(m.id)} className="flex-1 bg-slate-100 text-slate-600 py-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-red-100 hover:text-red-700 transition-all">
                      <Trash2 className="w-3 h-3" /> Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'rotation' && (
        <>
          <div className="bg-emerald-900 p-5 rounded-3xl text-white shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                <Utensils className="w-6 h-6 text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold">Kelola Menu Rotasi</p>
                <p className="text-[10px] text-emerald-300">Pilih keluarga untuk mengatur menu rotasi GFCF mereka</p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-10 text-slate-400 text-sm">Memuat...</div>
          ) : parents.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-400">Belum ada orang tua terdaftar</p>
            </div>
          ) : (
            <div className="space-y-3">
              {parents.map(p => (
                <button
                  key={p.id}
                  onClick={() => setRotationParentId(p.id)}
                  className="w-full bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-emerald-300 transition-all text-left group"
                >
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Utensils className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{p.name}</p>
                    {p.child_nickname && (
                      <p className="text-[10px] text-emerald-600 font-bold">Anak: {p.child_nickname}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg uppercase">Edit Rotasi</span>
                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ===== Module Form Component =====
const CATEGORIES = ['Spiritual', 'Pondasi', 'Nutrisi', 'Perilaku', 'Keluarga'];

export const ModuleForm: React.FC<{
  module: DbModule | null;
  onBack: () => void;
  onSaved: () => void;
}> = ({ module, onBack, onSaved }) => {
  const [title, setTitle] = useState(module?.title || '');
  const [description, setDescription] = useState(module?.description || '');
  const [content, setContent] = useState(module?.content || '');
  const [category, setCategory] = useState(module?.category || 'Pondasi');
  const [keyTakeaway, setKeyTakeaway] = useState(module?.key_takeaway || '');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category) {
      setError('Judul dan kategori wajib diisi');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('description', description.trim());
      fd.append('content', content.trim());
      fd.append('category', category);
      fd.append('key_takeaway', keyTakeaway.trim());
      if (pdfFile) fd.append('pdf', pdfFile);

      if (module) {
        await api.updateModule(module.id, fd);
      } else {
        await api.createModule(fd);
      }
      onSaved();
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest hover:text-indigo-600">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      <h2 className="text-xl font-bold text-slate-800">{module ? 'Edit Modul' : 'Tambah Modul Baru'}</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs font-medium">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase mb-1.5 block">Judul Modul *</label>
          <input
            className="w-full p-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            value={title} onChange={e => setTitle(e.target.value)}
            placeholder="Judul materi edukasi"
          />
        </div>

        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase mb-1.5 block">Kategori *</label>
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map(c => (
              <button key={c} type="button" onClick={() => setCategory(c)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold border transition-all ${category === c ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-400 border-slate-200'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase mb-1.5 block">Deskripsi Singkat</label>
          <input
            className="w-full p-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            value={description} onChange={e => setDescription(e.target.value)}
            placeholder="Ringkasan modul dalam 1 kalimat"
          />
        </div>

        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase mb-1.5 block">Intisari / Key Takeaway</label>
          <input
            className="w-full p-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            value={keyTakeaway} onChange={e => setKeyTakeaway(e.target.value)}
            placeholder="Pesan utama dari materi ini"
          />
        </div>

        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase mb-1.5 block">Isi Materi</label>
          <textarea
            className="w-full p-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 h-40 resize-none"
            value={content} onChange={e => setContent(e.target.value)}
            placeholder="Tulis isi materi lengkap di sini..."
          />
        </div>

        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase mb-1.5 block">Upload PDF (Opsional)</label>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => fileRef.current?.click()}
              className="bg-blue-50 text-blue-700 px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2 border border-blue-200 hover:bg-blue-100 transition-all">
              <Upload className="w-4 h-4" /> {pdfFile ? 'Ganti PDF' : 'Pilih PDF'}
            </button>
            {pdfFile && <span className="text-xs text-slate-500 truncate flex-1">{pdfFile.name}</span>}
            {!pdfFile && module?.pdf_path && <span className="text-xs text-emerald-600 font-bold">PDF sudah ada</span>}
          </div>
          <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={e => setPdfFile(e.target.files?.[0] || null)} />
        </div>

        <button
          type="submit" disabled={saving}
          className="w-full bg-indigo-600 text-white py-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 active:scale-95 transition-all"
        >
          <Save className="w-4 h-4" /> {saving ? 'Menyimpan...' : (module ? 'Update Modul' : 'Simpan Modul')}
        </button>
      </form>
    </div>
  );
};

const ParentDetailView: React.FC<{ data: ParentDetail; onBack: () => void }> = ({ data, onBack }) => {
  const { user, biodata, entries } = data;
  const [adminNotes, setAdminNotes] = useState((biodata as any)?.adminNotes || '');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  const saveAdminNotes = async () => {
    setSavingNotes(true);
    try {
      await api.saveAdminNotes(user.id, adminNotes);
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 2000);
    } catch (err) { console.error(err); }
    setSavingNotes(false);
  };

  const complianceRate = useMemo(() => {
    if (entries.length === 0) return 0;
    return Math.round((entries.filter(e => e.isCompliant).length / entries.length) * 100);
  }, [entries]);

  const analytics = useMemo(() => {
    const behaviorCounts: Record<string, number> = {};
    const physicalCounts: Record<string, number> = {};
    const deviationCounts: Record<string, number> = {};
    entries.forEach(e => {
      if (e.behavior) {
        e.behavior.split(',').forEach(tag => {
          const t = tag.trim();
          if (t) behaviorCounts[t] = (behaviorCounts[t] || 0) + 1;
        });
      }
      if (e.physical) {
        e.physical.split(',').forEach(tag => {
          const t = tag.trim();
          if (t) physicalCounts[t] = (physicalCounts[t] || 0) + 1;
        });
      }
      if (!e.isCompliant && e.deviationReason) {
        deviationCounts[e.deviationReason] = (deviationCounts[e.deviationReason] || 0) + 1;
      }
    });
    const toArr = (c: Record<string, number>) => Object.entries(c).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);
    return { behavior: toArr(behaviorCounts), physical: toArr(physicalCounts), deviation: toArr(deviationCounts) };
  }, [entries]);

  const groupedEntries = useMemo(() => {
    const groups: { [key: string]: JournalEntry[] } = {};
    entries.forEach(e => { if (!groups[e.date]) groups[e.date] = []; groups[e.date].push(e); });
    return Object.keys(groups).sort((a, b) => {
      const da = new Date(a.split('/').reverse().join('-')).getTime();
      const db = new Date(b.split('/').reverse().join('-')).getTime();
      return db - da;
    }).map(date => ({ date, items: groups[date] }));
  }, [entries]);

  const age = useMemo(() => {
    if (!biodata?.birthDate) return '-';
    const birth = new Date(biodata.birthDate);
    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) years--;
    return `${years} Tahun`;
  }, [biodata?.birthDate]);

  return (
    <div className="space-y-6 pb-20">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest hover:text-indigo-600">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
        <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center">
          <User className="w-8 h-8 text-emerald-600" />
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-800">{biodata?.nickname || user.name}</h2>
          <p className="text-xs text-slate-500">{biodata?.fullName || user.email} • {age}</p>
        </div>
      </div>

      {biodata && (
        <div className="bg-slate-900 p-6 rounded-3xl text-white space-y-4 shadow-xl">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-400">Profil Klinis</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><p className="text-[9px] text-slate-400 uppercase font-black">Diagnosis</p><p className="text-xs font-semibold">{biodata.diagnosis || '-'}</p></div>
            <div><p className="text-[9px] text-red-400 uppercase font-black">Alergi</p><p className="text-xs font-semibold text-red-200">{biodata.allergies || 'Tidak ada'}</p></div>
          </div>
          <div className="pt-2 border-t border-white/10">
            <p className="text-[9px] text-slate-400 uppercase font-black mb-1">Catatan Orang Tua</p>
            <p className="text-[11px] text-slate-300 italic">{biodata.specialNotes || '-'}</p>
          </div>
        </div>
      )}

      {/* Admin Notes - editable */}
      <div className="bg-indigo-50 p-5 rounded-3xl border border-indigo-200 space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-600" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-600">Catatan Admin / Psikolog</h3>
        </div>
        <textarea
          className="w-full p-3 text-sm border border-indigo-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 transition-all h-24 resize-none bg-white"
          value={adminNotes}
          onChange={e => setAdminNotes(e.target.value)}
          placeholder="Tulis catatan klinis untuk keluarga ini..."
        />
        <button
          onClick={saveAdminNotes}
          disabled={savingNotes}
          className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 active:scale-95 transition-all disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          {notesSaved ? 'Tersimpan!' : savingNotes ? 'Menyimpan...' : 'Simpan Catatan'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <BrainCircuit className="w-4 h-4 text-emerald-500" />
            <span className="text-[10px] font-black text-slate-400 uppercase">Kepatuhan</span>
          </div>
          <p className="text-2xl font-black text-slate-800">{complianceRate}%</p>
          <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Jurnal</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-4 h-4 text-orange-500" />
            <span className="text-[10px] font-black text-slate-400 uppercase">Penyimpangan</span>
          </div>
          <p className="text-2xl font-black text-slate-800">{entries.filter(e => !e.isCompliant).length}</p>
          <p className="text-[10px] text-orange-600 font-bold">dari {entries.length} entri</p>
        </div>
      </div>

      {analytics.behavior.length > 0 && (
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600" /> Analisis Perilaku
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.behavior} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} width={90} />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                  {analytics.behavior.map((_, i) => <Cell key={i} fill={i === 0 ? '#10b981' : '#94a3b8'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {analytics.physical.length > 0 && (
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-rose-500" /> Kondisi Fisik
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.physical} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} width={90} />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12} fill="#f43f5e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {analytics.deviation.length > 0 && (
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-orange-500" /> Alasan Penyimpangan
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.deviation} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} width={90} />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12} fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-emerald-600" /> Jurnal ({entries.length} entri)
          </h3>
          {entries.length > 0 && (
            <button
              onClick={() => {
                const header = 'Tanggal,Waktu Makan,Makanan,Patuh GFCF,Alasan Penyimpangan,Perilaku,Kondisi Fisik,Protein,Karbo,Lemak,Link Resep,Durasi Tidur,Kualitas Tidur,Catatan Tidur';
                const rows = entries.map(e => [
                  e.date, e.mealType, `"${(e.food || '').replace(/"/g, '""')}"`,
                  e.isCompliant ? 'Ya' : 'Tidak', `"${(e.deviationReason || '').replace(/"/g, '""')}"`,
                  `"${(e.behavior || '').replace(/"/g, '""')}"`, `"${(e.physical || '').replace(/"/g, '""')}"`,
                  (e as any).nutrition?.protein || '', (e as any).nutrition?.carbs || '', (e as any).nutrition?.fats || '',
                  (e as any).recipeLink || '', (e as any).sleep?.duration || '', (e as any).sleep?.quality || '',
                  `"${((e as any).sleep?.notes || '').replace(/"/g, '""')}"`
                ].join(','));
                const csv = '\uFEFF' + [header, ...rows].join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `jurnal-${(biodata?.nickname || user.name).replace(/\s+/g, '-')}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="bg-blue-600 text-white px-3 py-2 rounded-xl text-[10px] font-bold flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          )}
        </div>
        {groupedEntries.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-3xl border border-dashed border-slate-200">
            <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-400">Belum ada jurnal</p>
          </div>
        ) : groupedEntries.map(group => (
          <div key={group.date} className="space-y-2">
            <div className="flex items-center gap-2 sticky top-0 bg-slate-50/90 backdrop-blur-sm py-1.5 z-10 border-b border-slate-100">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-xs font-bold text-slate-800">{group.date}</span>
              <span className="text-[9px] bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full font-bold">{group.items.length} entri</span>
            </div>
            {group.items.map(entry => (
              <div key={entry.id} className={`bg-white p-4 rounded-2xl border shadow-sm space-y-2 ${!entry.isCompliant ? 'border-orange-200 border-l-4 border-l-orange-500' : 'border-slate-100'}`}>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full uppercase tracking-tight">{entry.mealType}</span>
                    {!entry.isCompliant && <span className="text-[8px] font-black bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full uppercase">Penyimpangan</span>}
                  </div>
                  <span className="text-xs font-bold text-slate-700 text-right max-w-[50%] truncate">{entry.food}</span>
                </div>
                {!entry.isCompliant && entry.deviationReason && (
                  <div className="bg-orange-50 p-2.5 rounded-xl border border-orange-100 border-l-4 border-l-orange-500">
                    <p className="text-[9px] font-black text-orange-700 uppercase mb-0.5">Alasan:</p>
                    <p className="text-[11px] text-orange-800 font-medium italic">"{entry.deviationReason}"</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div><span className="text-slate-400 text-[9px] font-bold uppercase">Perilaku:</span><p className="text-[11px] text-slate-600 leading-relaxed">{entry.behavior || '-'}</p></div>
                  <div><span className="text-slate-400 text-[9px] font-bold uppercase">Fisik:</span><p className="text-[11px] text-slate-600 leading-relaxed">{entry.physical || '-'}</p></div>
                </div>
                {entry.isCompliant ? (
                  <div className="flex items-center gap-1 pt-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span><span className="text-[10px] font-bold text-emerald-600">Patuh GFCF</span></div>
                ) : (
                  <div className="flex items-center gap-1 pt-1"><span className="w-2 h-2 rounded-full bg-orange-500"></span><span className="text-[10px] font-bold text-orange-600">Tidak Patuh</span></div>
                )}
                {(entry.nutrition?.protein || entry.nutrition?.carbs || entry.nutrition?.fats) && (
                  <div className="bg-blue-50 p-2.5 rounded-xl border border-blue-100 mt-1">
                    <p className="text-[9px] font-black text-blue-700 uppercase mb-1">Nutrisi:</p>
                    <div className="grid grid-cols-3 gap-2">
                      {entry.nutrition.protein && <div><span className="text-[8px] text-blue-400 font-bold">Protein</span><p className="text-[11px] text-blue-700 font-medium">{entry.nutrition.protein}</p></div>}
                      {entry.nutrition.carbs && <div><span className="text-[8px] text-blue-400 font-bold">Karbo</span><p className="text-[11px] text-blue-700 font-medium">{entry.nutrition.carbs}</p></div>}
                      {entry.nutrition.fats && <div><span className="text-[8px] text-blue-400 font-bold">Lemak</span><p className="text-[11px] text-blue-700 font-medium">{entry.nutrition.fats}</p></div>}
                    </div>
                  </div>
                )}
                {entry.recipeLink && (
                  <div className="pt-1">
                    <span className="text-slate-400 text-[9px] font-bold uppercase">Link Resep:</span>
                    <p className="text-[11px] text-blue-600 truncate">{entry.recipeLink}</p>
                  </div>
                )}
                {(entry.sleep?.duration || entry.sleep?.quality) && (
                  <div className="bg-indigo-50 p-2.5 rounded-xl border border-indigo-100 mt-1">
                    <p className="text-[9px] font-black text-indigo-700 uppercase mb-1">Tidur:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {entry.sleep.duration && <div><span className="text-[8px] text-indigo-400 font-bold">Durasi</span><p className="text-[11px] text-indigo-700 font-medium">{entry.sleep.duration} jam</p></div>}
                      {entry.sleep.quality && <div><span className="text-[8px] text-indigo-400 font-bold">Kualitas</span><p className="text-[11px] text-indigo-700 font-medium">{entry.sleep.quality}</p></div>}
                    </div>
                    {entry.sleep.notes && <p className="text-[10px] text-indigo-600 italic mt-1">{entry.sleep.notes}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// ===== Rotation Editor Component =====
export const ROTATION_DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];  
const DAYS = ROTATION_DAYS;
const MEAL_SLOTS = [
  { key: 'pagi', label: 'Pagi', icon: 'sun' },
  { key: 'siang', label: 'Siang', icon: 'coffee' },
  { key: 'sore', label: 'Sore', icon: 'sun' },
  { key: 'malam', label: 'Malam', icon: 'moon' },
] as const;

interface RotationWeekData {
  weekNumber: number;
  days: { [day: string]: { pagi: string; siang: string; sore: string; malam: string } };
}

function createEmptyWeeks(count: number): RotationWeekData[] {
  return Array.from({ length: count }, (_, i) => ({
    weekNumber: i + 1,
    days: Object.fromEntries(DAYS.map(d => [d, { pagi: '', siang: '', sore: '', malam: '' }])),
  }));
}

export const RotationEditor: React.FC<{
  parentId: number;
  parentName: string;
  childNickname?: string;
  onBack: () => void;
}> = ({ parentId, parentName, childNickname, onBack }) => {
  const [weeks, setWeeks] = useState<RotationWeekData[]>(createEmptyWeeks(4));
  const [activeWeek, setActiveWeek] = useState(0);
  const [activeDay, setActiveDay] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getRotationForUser(parentId)
      .then(data => {
        if (data.weeks && data.weeks.length > 0) {
          // Merge fetched data into empty 4-week template
          const merged = createEmptyWeeks(4);
          for (const w of data.weeks) {
            const idx = merged.findIndex(m => m.weekNumber === w.weekNumber);
            if (idx >= 0) {
              for (const [day, menu] of Object.entries(w.days)) {
                merged[idx].days[day] = menu as any;
              }
            }
          }
          setWeeks(merged);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [parentId]);

  const updateMeal = (weekIdx: number, day: string, slot: string, value: string) => {
    setWeeks(prev => {
      const copy = prev.map(w => ({ ...w, days: { ...w.days } }));
      copy[weekIdx].days[day] = { ...copy[weekIdx].days[day], [slot]: value };
      return copy;
    });
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await api.saveRotationForUser(parentId, weeks);
      setSaved(true);
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  const currentDay = DAYS[activeDay];
  const currentMeals = weeks[activeWeek]?.days[currentDay] || { pagi: '', siang: '', sore: '', malam: '' };

  if (loading) {
    return <div className="flex items-center justify-center py-20 text-slate-400 text-sm">Memuat rotasi...</div>;
  }

  return (
    <div className="space-y-4 pb-20">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest hover:text-indigo-600">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      <div className="bg-emerald-900 p-5 rounded-3xl text-white shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
            <Utensils className="w-6 h-6 text-emerald-300" />
          </div>
          <div>
            <p className="text-sm font-bold">Menu Rotasi — {childNickname || parentName}</p>
            <p className="text-[10px] text-emerald-300">4 minggu × 7 hari × 4 waktu makan</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs font-medium">{error}</div>
      )}
      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3 rounded-xl text-xs font-medium">Rotasi berhasil disimpan!</div>
      )}

      {/* Week selector */}
      <div className="flex gap-2">
        {weeks.map((w, idx) => (
          <button key={w.weekNumber} onClick={() => setActiveWeek(idx)}
            className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${activeWeek === idx ? 'bg-emerald-600 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-100'}`}>
            Mg {w.weekNumber}
          </button>
        ))}
      </div>

      {/* Day selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 no-scrollbar">
        {DAYS.map((day, idx) => (
          <button key={day} onClick={() => setActiveDay(idx)}
            className={`px-3 py-2 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${activeDay === idx ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-400 border border-slate-100'}`}>
            {day}
          </button>
        ))}
      </div>

      {/* Meal inputs for selected week+day */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Minggu {weeks[activeWeek].weekNumber} — {currentDay}</span>
        </div>

        <div className="space-y-3">
          <div>
            <label className="flex items-center gap-1.5 mb-1.5">
              <Sun className="w-3.5 h-3.5 text-orange-400" />
              <span className="text-[10px] font-bold text-slate-500 uppercase">Pagi</span>
            </label>
            <input
              className="w-full p-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
              value={currentMeals.pagi}
              onChange={e => updateMeal(activeWeek, currentDay, 'pagi', e.target.value)}
              placeholder="Menu sarapan..."
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 mb-1.5">
              <Coffee className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] font-bold text-slate-500 uppercase">Siang</span>
            </label>
            <input
              className="w-full p-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
              value={currentMeals.siang}
              onChange={e => updateMeal(activeWeek, currentDay, 'siang', e.target.value)}
              placeholder="Menu makan siang..."
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 mb-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-[10px] font-bold text-slate-500 uppercase">Sore</span>
            </label>
            <input
              className="w-full p-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
              value={currentMeals.sore}
              onChange={e => updateMeal(activeWeek, currentDay, 'sore', e.target.value)}
              placeholder="Menu sore..."
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 mb-1.5">
              <Moon className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-[10px] font-bold text-slate-500 uppercase">Malam</span>
            </label>
            <input
              className="w-full p-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
              value={currentMeals.malam}
              onChange={e => updateMeal(activeWeek, currentDay, 'malam', e.target.value)}
              placeholder="Menu makan malam..."
            />
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-emerald-600 text-white py-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 disabled:opacity-50 active:scale-95 transition-all"
      >
        <Save className="w-4 h-4" /> {saving ? 'Menyimpan...' : 'Simpan Semua Rotasi'}
      </button>
    </div>
  );
};
