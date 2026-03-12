
import React, { useState } from 'react';
import { Search, X, AlertTriangle, CheckCircle2, ArrowRight, Info, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

interface AIAnalysis {
  status: 'safe' | 'forbidden' | 'caution';
  reason: string;
  replacements: string[];
  note: string;
}

export const FoodSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeFood = async () => {
    if (query.length < 2) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analisis apakah bahan makanan "${query}" aman untuk diet GFCF (Gluten-Free Casein-Free) bagi anak Autisme/ADHD.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: {
                type: Type.STRING,
                description: "Pilih: 'safe' jika bebas gluten/kasein, 'forbidden' jika mengandung salah satunya, 'caution' jika berisiko kontaminasi atau BTP samar.",
              },
              reason: {
                type: Type.STRING,
                description: "Penjelasan singkat mengapa bahan ini aman atau dilarang.",
              },
              replacements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Daftar bahan pengganti yang Thayyib dan aman.",
              },
              note: {
                type: Type.STRING,
                description: "Pesan penyemangat singkat untuk orang tua berbasis nilai sabar/ikhtiar.",
              }
            },
            required: ["status", "reason", "replacements", "note"]
          },
          systemInstruction: "Anda adalah ahli gizi spesialis diet GFCF untuk ABK dengan pendekatan Islam (Halal & Thayyib). Berikan jawaban yang akurat, empati, dan praktis untuk konteks Indonesia."
        }
      });

      const data = JSON.parse(response.text || '{}') as AIAnalysis;
      setResult(data);
    } catch (err) {
      console.error("AI Error:", err);
      setError("Maaf Bunda, terjadi gangguan koneksi saat bertanya pada AI. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'safe': return { 
        bg: 'bg-emerald-50', 
        border: 'border-emerald-100', 
        text: 'text-emerald-700', 
        icon: CheckCircle2, 
        label: 'Aman / Thayyib',
        iconColor: 'text-emerald-500'
      };
      case 'forbidden': return { 
        bg: 'bg-red-50', 
        border: 'border-red-100', 
        text: 'text-red-700', 
        icon: AlertTriangle, 
        label: 'Dilarang (Berbahaya)',
        iconColor: 'text-red-500'
      };
      case 'caution': return { 
        bg: 'bg-amber-50', 
        border: 'border-amber-100', 
        text: 'text-amber-700', 
        icon: AlertCircle, 
        label: 'Waspada / Cek Label',
        iconColor: 'text-amber-500'
      };
      default: return null;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') analyzeFood();
  };

  const statusConfig = result ? getStatusConfig(result.status) : null;

  return (
    <div className="relative w-full space-y-4">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
        </div>
        <input
          type="text"
          className="block w-full pl-11 pr-24 py-4 bg-white border border-slate-100 rounded-3xl text-sm shadow-sm focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all placeholder:text-slate-400"
          placeholder="Tanyakan bahan (misal: Kecap, Saus Tiram, Maizena)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <div className="absolute inset-y-0 right-0 pr-2 flex items-center gap-1">
          {query && (
            <button onClick={() => { setQuery(''); setResult(null); }} className="p-2 text-slate-300 hover:text-slate-500 transition-colors">
              <X className="h-4 w-4" />
            </button>
          )}
          <button 
            onClick={analyzeFood}
            disabled={loading || query.length < 2}
            className="bg-emerald-600 text-white px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-md active:scale-95"
          >
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            Tanya AI
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-[11px] text-red-600 font-medium flex gap-2 items-center animate-in fade-in slide-in-from-top-2">
          <AlertTriangle className="w-4 h-4" /> {error}
        </div>
      )}

      {loading && !result && (
        <div className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm text-center space-y-3 animate-pulse">
          <div className="w-12 h-12 bg-emerald-100 rounded-full mx-auto flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-emerald-600 animate-bounce" />
          </div>
          <p className="text-xs text-slate-500 font-medium">AI sedang menganalisis kandungan untuk ananda...</p>
        </div>
      )}

      {result && statusConfig && (
        <div className={`p-6 ${statusConfig.bg} rounded-3xl border ${statusConfig.border} shadow-sm animate-in zoom-in-95 duration-300 space-y-4`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-xl shadow-sm">
                <statusConfig.icon className={`w-5 h-5 ${statusConfig.iconColor}`} />
              </div>
              <div>
                <h4 className={`text-sm font-black uppercase tracking-tight ${statusConfig.text}`}>{query}</h4>
                <p className={`text-[10px] font-bold uppercase tracking-widest opacity-70`}>{statusConfig.label}</p>
              </div>
            </div>
            <div className="text-[8px] font-black bg-white/50 px-2 py-0.5 rounded-lg uppercase tracking-widest text-slate-400">Gemini AI Verified</div>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {result.reason}
            </p>

            {result.replacements.length > 0 && (
              <div className="bg-white/60 p-4 rounded-2xl border border-white">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3 text-emerald-500" /> Pengganti Thayyib:
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.replacements.map((r, i) => (
                    <span key={i} className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-3 py-1 rounded-xl shadow-sm">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200/30">
              <p className="text-[10px] text-slate-500 italic leading-relaxed">
                <span className="font-bold text-emerald-600">Pesan Bunda:</span> {result.note}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
