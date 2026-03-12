
import React, { useState } from 'react';
import { UserRole, User } from '../types';
import { api, setToken } from '../api';
import { Leaf, ShieldCheck, Heart, ArrowRight, Mail, Lock, UserPlus, LogIn, AlertCircle, Eye, EyeOff, Baby, CalendarDays, Stethoscope, ShieldAlert, StickyNote, User as UserIcon } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Biodata fields
  const [childFullName, setChildFullName] = useState('');
  const [childNickname, setChildNickname] = useState('');
  const [childBirthDate, setChildBirthDate] = useState('');
  const [childDiagnosis, setChildDiagnosis] = useState('');
  const [childAllergies, setChildAllergies] = useState('');
  const [childNotes, setChildNotes] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let result;
      if (mode === 'register') {
        result = await api.register(name, email, password, {
          childFullName, childNickname, childBirthDate, childDiagnosis, childAllergies, childNotes
        });
      } else {
        result = await api.login(email, password);
      }
      setToken(result.token);
      onLogin({
        id: result.user.id.toString(),
        name: result.user.name,
        role: result.user.role as UserRole,
      });
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-3xl mb-4 transform rotate-6">
            <Leaf className="w-8 h-8 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-black text-emerald-900 tracking-tight">GFCF Monitor</h1>
          <p className="text-slate-500 text-sm mt-2">Ikhtiar & Cinta: Pendampingan Autisme & ADHD</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
          <div className="flex bg-slate-100 rounded-2xl p-1">
            <button type="button" onClick={() => { setMode('login'); setError(''); }} className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${mode === 'login' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-400'}`}>
              <LogIn className="w-4 h-4 inline mr-1" /> Masuk
            </button>
            <button type="button" onClick={() => { setMode('register'); setError(''); }} className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${mode === 'register' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-400'}`}>
              <UserPlus className="w-4 h-4 inline mr-1" /> Daftar
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Nama Lengkap</label>
              <div className="relative">
                <Heart className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text" required value={name} onChange={e => setName(e.target.value)}
                  placeholder="Nama keluarga / Bunda"
                  className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="contoh@email.com"
                className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'}
                minLength={mode === 'register' ? 6 : undefined}
                className="w-full pl-10 pr-10 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <>
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-3">Data Ananda</p>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Nama Lengkap Anak</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text" value={childFullName} onChange={e => setChildFullName(e.target.value)}
                    placeholder="Nama lengkap anak"
                    className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Nama Panggilan Anak</label>
                <div className="relative">
                  <Baby className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text" value={childNickname} onChange={e => setChildNickname(e.target.value)}
                    placeholder="Contoh: Adek, Kakak, dll"
                    className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Tanggal Lahir Anak</label>
                <div className="relative">
                  <CalendarDays className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="date" value={childBirthDate} onChange={e => setChildBirthDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Diagnosis</label>
                <div className="relative">
                  <Stethoscope className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text" value={childDiagnosis} onChange={e => setChildDiagnosis(e.target.value)}
                    placeholder="Contoh: ASD, ADHD, dll"
                    className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Riwayat Alergi</label>
                <div className="relative">
                  <ShieldAlert className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text" value={childAllergies} onChange={e => setChildAllergies(e.target.value)}
                    placeholder="Contoh: Susu sapi, Telur, dll"
                    className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Catatan Tambahan</label>
                <div className="relative">
                  <StickyNote className="w-4 h-4 text-slate-300 absolute left-3 top-3" />
                  <textarea
                    value={childNotes} onChange={e => setChildNotes(e.target.value)}
                    placeholder="Info tambahan tentang kondisi anak..."
                    rows={2}
                    className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit" disabled={loading}
            className="w-full bg-emerald-600 text-white py-3.5 rounded-xl text-sm font-bold shadow-lg disabled:opacity-50 transition-all active:scale-[0.98]"
          >
            {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar Sekarang'}
          </button>

          {mode === 'register' && (
            <p className="text-[10px] text-slate-400 text-center">
              Pendaftaran hanya untuk <strong>Orang Tua</strong>. Akun Admin dibuat oleh sistem.
            </p>
          )}
        </form>

        <div className="text-center pt-4">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mb-4">Didukung oleh Nilai Keislaman</p>
          <div className="space-y-3">
            <p className="font-arabic text-2xl text-emerald-800 opacity-80 leading-relaxed">
              إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ
            </p>
            <div className="space-y-1">
              <p className="text-[10px] text-emerald-700 font-bold italic">
                "Sesungguhnya hanya orang-orang yang bersabarlah yang dicukupkan pahala mereka tanpa batas."
              </p>
              <p className="text-[9px] text-slate-400 font-black tracking-widest uppercase">QS. Az-Zumar: 10</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
