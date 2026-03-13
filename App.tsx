
import React, { useState, useEffect, useMemo } from 'react';
import { ViewState, User, UserRole, Module } from './types';
import { SPIRITUAL_GEMS } from './constants';
import { BottomNav } from './components/BottomNav';
import { ModuleCard } from './components/ModuleCard';
import { ProgressChart } from './components/ProgressChart';
import { RotationMenu } from './components/RotationMenu';
import { FoodGuide } from './components/FoodGuide';
import { DailyJournal } from './components/DailyJournal';
import { ImplementationChecklist } from './components/ImplementationChecklist';
import { Login } from './components/Login';
import { AdminDashboard, ModuleForm, RotationEditor } from './components/AdminDashboard';
import { ChildBiodataForm } from './components/ChildBiodataForm';
import { FoodSearch } from './components/FoodSearch';
import { clearToken, api } from './api';
import { Book, Star, Leaf, ArrowLeft, ArrowRight, Heart, Quote, Users, Search, Filter, Info, LogOut, ShieldCheck, UserCircle, ChevronRight, BrainCircuit, Sparkles, BookOpen, Lightbulb, Download, Plus, Edit3, Trash2, FileText, Utensils } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setView] = useState<ViewState>(ViewState.HOME);
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [customModules, setCustomModules] = useState<any[]>([]);

  // Admin module form state
  const [showAdminModuleForm, setShowAdminModuleForm] = useState(false);
  const [editingAdminModuleId, setEditingAdminModuleId] = useState<number | null>(null);
  // Admin rotation state
  const [adminParents, setAdminParents] = useState<any[]>([]);
  const [adminRotationParentId, setAdminRotationParentId] = useState<number | null>(null);

  const categories = ['Semua', 'Spiritual', 'Pondasi', 'Nutrisi', 'Perilaku', 'Keluarga'];

  // Fetch custom modules from DB
  useEffect(() => {
    if (currentUser) {
      api.getModules().then(setCustomModules).catch(console.error);
    }
  }, [currentUser]);

  // Fetch parents list for admin
  useEffect(() => {
    if (currentUser?.role === UserRole.ADMIN) {
      api.getParents().then(setAdminParents).catch(console.error);
    }
  }, [currentUser]);

  const refreshCustomModules = () => {
    api.getModules().then(setCustomModules).catch(console.error);
  };

  const handleDeleteModule = async (dbId: number) => {
    if (!window.confirm('Hapus modul ini?')) return;
    try {
      await api.deleteModule(dbId);
      refreshCustomModules();
    } catch (err) { console.error(err); }
  };

  // Modules from DB only
  const allModules = useMemo(() => {
    return customModules.map(m => ({
      id: m.id,
      title: m.title,
      description: m.description || '',
      content: m.description || '',
      category: m.category as any,
      keyTakeaway: m.key_takeaway || undefined,
      fullBody: m.content || undefined,
      _pdfPath: m.pdf_path,
      _dbId: m.id,
    })) as Module[];
  }, [customModules]);

  const sortedModules = useMemo(() => {
    const priority = { 'Spiritual': 1, 'Pondasi': 2, 'Nutrisi': 3, 'Perilaku': 4, 'Keluarga': 5 };
    return [...allModules].sort((a, b) => {
      const pA = priority[a.category as keyof typeof priority] || 99;
      const pB = priority[b.category as keyof typeof priority] || 99;
      if (pA === pB) return a.id - b.id;
      return pA - pB;
    });
  }, [allModules]);

  const filteredModules = activeCategory === 'Semua' 
    ? sortedModules 
    : sortedModules.filter(m => m.category === activeCategory);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setView(user.role === UserRole.ADMIN ? ViewState.ADMIN_DASHBOARD : ViewState.HOME);
  };

  const handleLogout = () => {
    clearToken();
    setCurrentUser(null);
    setView(ViewState.HOME);
  };

  const openModule = (module: Module) => {
    setSelectedModule(module);
    setView(ViewState.READ_MODULE);
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  const renderHeader = () => (
    <header className="bg-white pt-10 pb-4 px-6 sticky top-0 z-40 border-b border-slate-100">
      <div className="max-w-md mx-auto flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2">
             <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">GFCF MONITOR</p>
             <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${currentUser.role === UserRole.ADMIN ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
               {currentUser.role === UserRole.ADMIN ? 'Admin' : 'Orang Tua'}
             </span>
          </div>
          <h1 className="text-xl font-bold text-emerald-900 leading-tight">
            {currentUser.role === UserRole.ADMIN ? 'Panel Admin' : 'Ikhtiar & Cinta'}
          </h1>
          <p className="text-[10px] text-slate-400">Halo, {currentUser.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleLogout} className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 hover:text-red-500 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
          <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center transform rotate-3">
             <Leaf className="w-5 h-5 text-emerald-600" />
          </div>
        </div>
      </div>
    </header>
  );

  const renderHome = () => {
    return (
      <div className="space-y-6">
        {/* Real-time Food Search */}
        <div className="space-y-2">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Pendeteksi Bahan (Cek Thayyib)</p>
          <FoodSearch />
        </div>

        <div className="bg-emerald-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
          <div className="absolute -top-4 -right-4 p-4 opacity-10 transform group-hover:scale-110 transition-transform">
            <BrainCircuit className="w-32 h-32" />
          </div>
          <p className="text-[10px] font-bold text-emerald-300 uppercase mb-2 tracking-widest">Bab 2: Gut-Brain Axis</p>
          <h2 className="text-2xl font-bold mb-2 relative z-10 leading-tight">Ikhtiar Melalui Ilmu & Doa</h2>
          <p className="text-emerald-100 text-xs mb-6 leading-relaxed relative z-10 opacity-90">
            Perbaiki usus ananda untuk ketenangan jiwanya. Mari mulai belajar pondasi GFCF hari ini.
          </p>
          <div className="flex gap-2 relative z-10">
            <button onClick={() => setView(ViewState.LEARN)} className="bg-white text-emerald-900 px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-emerald-50 transition-all shadow-lg">
              Baca Panduan <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div onClick={() => setView(ViewState.BIODATA)} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4 cursor-pointer hover:border-emerald-500 transition-all group">
          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-emerald-50 transition-colors">
            <UserCircle className="w-6 h-6 text-slate-400 group-hover:text-emerald-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-slate-800">Biodata Ananda</h3>
            <p className="text-[10px] text-slate-500">Lengkapi data ananda untuk sinkronisasi admin</p>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500" />
        </div>

        <ImplementationChecklist />

        <div className="grid grid-cols-2 gap-4 pb-4">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-orange-100 rounded-lg"><Star className="w-4 h-4 text-orange-600" /></div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Kepatuhan</span>
            </div>
            <p className="text-2xl font-black text-slate-800">85%</p>
            <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">Thayyib Index</p>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-blue-100 rounded-lg"><Users className="w-4 h-4 text-blue-600" /></div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Keluarga</span>
            </div>
            <p className="text-2xl font-black text-slate-800">4+</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Inspirasi Orang Tua</p>
          </div>
        </div>
      </div>
    );
  };

  const renderLearn = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 leading-tight">Cahaya Ilmu</h2>
          <p className="text-slate-500 text-xs mt-1">Katalog panduan ikhtiar Bunda & Ayah.</p>
        </div>
        <div className="bg-emerald-100 p-2 rounded-2xl"><BookOpen className="w-6 h-6 text-emerald-600" /></div>
      </div>

      {currentUser.role === UserRole.ADMIN && (
        <button
          onClick={() => { setEditingAdminModuleId(null); setShowAdminModuleForm(true); }}
          className="w-full bg-emerald-600 text-white py-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 active:scale-95 transition-all"
        >
          <Plus className="w-5 h-5" /> Tambah Modul Baru
        </button>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-6 px-6 no-scrollbar">
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${activeCategory === cat ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-200' : 'bg-white text-slate-400 border-slate-100 hover:border-emerald-200'}`}>
            {cat}
          </button>
        ))}
      </div>

      {activeCategory === 'Semua' && (
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-20"><Heart className="w-24 h-24" /></div>
          <div className="relative z-10">
            <span className="text-[9px] font-black uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded-lg mb-3 inline-block tracking-widest">Utama</span>
            <h3 className="text-lg font-bold mb-1">Panduan GFCF untuk ABK</h3>
            <p className="text-[11px] text-indigo-100 mb-4 opacity-80 leading-relaxed">Mempelajari cara menyatukan Ilmu, Ikhtiar, dān Cinta Orāng Tuā berdasarkan riset psikologi.</p>
            <button onClick={() => setActiveCategory('Spiritual')} className="bg-white text-indigo-700 px-4 py-2 rounded-xl text-[10px] font-bold shadow-md">Baca Pondasi Spiritual</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {filteredModules.length > 0 ? (
          filteredModules.map((module) => (
            <div key={module.id} className="relative">
              <ModuleCard module={module} onClick={openModule} />
              {(module as any)._pdfPath && (
                <div className="absolute top-3 right-3 bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-lg flex items-center gap-0.5 shadow-sm z-10">
                  <FileText className="w-2.5 h-2.5" /> PDF
                </div>
              )}
              {currentUser.role === UserRole.ADMIN && (module as any)._dbId && (
                <div className="flex gap-1.5 mt-1.5">
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditingAdminModuleId((module as any)._dbId); setShowAdminModuleForm(true); }}
                    className="flex-1 bg-white text-slate-500 py-1.5 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 border border-slate-100 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteModule((module as any)._dbId); }}
                    className="flex-1 bg-white text-slate-500 py-1.5 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 border border-slate-100 hover:bg-red-50 hover:text-red-600 transition-all"
                  >
                    <Trash2 className="w-3 h-3" /> Hapus
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-2 text-center py-12 text-slate-400 bg-white rounded-3xl border border-dashed border-slate-200">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm font-medium">Modul belum tersedia.</p>
          </div>
        )}
      </div>
      
      <div className="pb-8"></div>
    </div>
  );

  const renderReadModule = () => {
    if (!selectedModule) return renderLearn();
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        <button onClick={() => setView(ViewState.LEARN)} className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest mb-4 hover:text-emerald-600 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog
        </button>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full uppercase tracking-widest">{selectedModule.category}</span>
          </div>
          <h2 className="text-3xl font-black text-slate-800 leading-tight break-words">{selectedModule.title}</h2>
          <div className="h-1 w-16 bg-emerald-500 rounded-full"></div>
        </div>

        {selectedModule.keyTakeaway && (
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden group border-4 border-emerald-100/20 break-words">
            <div className="absolute top-0 right-0 p-4 opacity-20 transform group-hover:scale-110 transition-transform">
              <Lightbulb className="w-12 h-12" />
            </div>
            <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 text-emerald-100">Intisari Ilmu:</p>
              <p className="text-lg font-bold leading-relaxed italic">
                "{selectedModule.keyTakeaway}"
              </p>
            </div>
          </div>
        )}

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 prose prose-slate max-w-none break-words">
          {selectedModule.fullBody ? (
            <div className="text-slate-600 leading-loose text-sm whitespace-pre-wrap">
              {selectedModule.fullBody}
            </div>
          ) : (
            <p className="text-slate-500 italic">Materi lengkap sedang disiapkan.</p>
          )}
        </div>

        {/* PDF Download button */}
        {(selectedModule as any)._pdfPath && (
          <a
            href={api.getUploadUrl((selectedModule as any)._pdfPath)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-blue-600 text-white py-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-blue-200 active:scale-95 transition-all"
          >
            <Download className="w-5 h-5" /> Download Materi PDF
          </a>
        )}

        <div className="pb-12"></div>
      </div>
    );
  };

  const renderAdminRotation = () => (
    <div className="space-y-6">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Utensils className="w-5 h-5 text-emerald-600" /> Kelola Menu Rotasi
        </h2>
        <p className="text-slate-500 text-sm">Pilih keluarga untuk mengatur menu rotasi GFCF.</p>
      </div>

      {adminParents.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-400">Belum ada orang tua terdaftar</p>
        </div>
      ) : (
        <div className="space-y-3">
          {adminParents.map((p: any) => (
            <button
              key={p.id}
              onClick={() => setAdminRotationParentId(p.id)}
              className="w-full bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-emerald-300 transition-all text-left group"
            >
              <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                <Utensils className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">{p.name}</p>
                {p.child_nickname && <p className="text-[10px] text-emerald-600 font-bold">Anak: {p.child_nickname}</p>}
              </div>
              <span className="text-[9px] font-black bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg uppercase">Edit Rotasi</span>
              <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500" />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const renderCurrentView = () => {
    // Admin dapat akses: ADMIN_DASHBOARD, LEARN, READ_MODULE, ROTATION
    if (currentUser.role === UserRole.ADMIN) {
      // Admin module form (from Edukasi page)
      if (showAdminModuleForm) {
        const editingDbModule = editingAdminModuleId ? customModules.find((m: any) => m.id === editingAdminModuleId) || null : null;
        return <ModuleForm module={editingDbModule} onBack={() => { setShowAdminModuleForm(false); setEditingAdminModuleId(null); }} onSaved={() => { setShowAdminModuleForm(false); setEditingAdminModuleId(null); refreshCustomModules(); }} />;
      }
      switch (currentView) {
        case ViewState.LEARN: return renderLearn();
        case ViewState.READ_MODULE: return renderReadModule();
        case ViewState.ROTATION:
          if (adminRotationParentId !== null) {
            const p = adminParents.find((par: any) => par.id === adminRotationParentId);
            return <RotationEditor parentId={adminRotationParentId} parentName={p?.name || ''} childNickname={p?.child_nickname} onBack={() => setAdminRotationParentId(null)} />;
          }
          return renderAdminRotation();
        default: return <AdminDashboard />;
      }
    }
    // Parent routes
    switch (currentView) {
      case ViewState.HOME: return renderHome();
      case ViewState.LEARN: return renderLearn();
      case ViewState.READ_MODULE: return renderReadModule();
      case ViewState.TOOLS: return <div className="space-y-6"><ProgressChart /><DailyJournal /><FoodGuide /></div>;
      case ViewState.ROTATION: return <div className="space-y-6"><h2 className="text-xl font-bold text-slate-800">Panduan Rotasi</h2><RotationMenu /></div>;
      case ViewState.SPIRITUAL: return renderSpiritual();
      case ViewState.BIODATA: return <ChildBiodataForm />;
      default: return renderHome();
    }
  };

  const renderSpiritual = () => (
    <div className="space-y-6">
       <div className="mb-2">
        <h2 className="text-xl font-bold text-slate-800">Spiritual Coping</h2>
        <p className="text-slate-500 text-sm">Menata hati dengan cahaya Al-Qur'an.</p>
      </div>

      {SPIRITUAL_GEMS.map((gem, i) => (
        <div key={i} className="bg-white rounded-3xl p-8 shadow-sm border border-emerald-50 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500 opacity-20 group-hover:opacity-100 transition-opacity"></div>
          <p className="font-arabic text-3xl leading-loose text-slate-800 mb-6 text-center">{gem.verse}</p>
          <div className="space-y-2 text-center">
            <p className="text-slate-600 italic text-sm">"{gem.meaning}"</p>
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{gem.ref}</p>
          </div>
          <div className="mt-6 pt-6 border-t border-slate-50">
            <p className="text-xs text-slate-500 leading-relaxed text-center"><span className="font-bold text-emerald-700">Pesan:</span> {gem.note}</p>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-safe">
      {renderHeader()}
      <main className="max-w-md mx-auto px-6 pb-28 pt-4">
        {renderCurrentView()}
      </main>
      <BottomNav currentView={currentView} setView={setView} userRole={currentUser.role} />
    </div>
  );
};

export default App;
