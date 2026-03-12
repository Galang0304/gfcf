
import React from 'react';
import { Module } from '../types';
import { BookOpen, Quote, Sparkles, Heart, Brain, Utensils, Users, Shield, ArrowRight } from 'lucide-react';

interface ModuleCardProps {
  module: Module;
  onClick: (module: Module) => void;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({ module, onClick }) => {
  const getCategoryTheme = (cat: string) => {
    switch (cat) {
      case 'Nutrisi': return { color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100', icon: Utensils };
      case 'Perilaku': return { color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-100', icon: Brain };
      case 'Spiritual': return { color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100', icon: Heart };
      case 'Pondasi': return { color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100', icon: Shield };
      case 'Keluarga': return { color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100', icon: Users };
      default: return { color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-100', icon: BookOpen };
    }
  };

  const theme = getCategoryTheme(module.category);
  const Icon = theme.icon;

  return (
    <div 
      onClick={() => onClick(module)}
      className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden transition-all active:scale-95 hover:shadow-md flex flex-col h-full cursor-pointer group"
    >
      <div className={`p-4 ${theme.bg} flex justify-between items-center`}>
        <div className={`p-2 rounded-2xl bg-white shadow-sm ${theme.color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg bg-white/50 ${theme.color}`}>
          {module.category}
        </span>
      </div>
      
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-sm text-slate-800 mb-2 leading-tight min-h-[2.5rem] flex items-center">
          {module.title}
        </h3>
        
        <p className="text-slate-500 text-[10px] mb-3 line-clamp-2 italic leading-relaxed">
          {module.description}
        </p>

        <div className="mt-auto pt-3 border-t border-slate-50 flex items-center justify-between">
          <span className={`text-[10px] font-bold ${theme.color} flex items-center gap-1 group-hover:gap-2 transition-all`}>
            Buka Materi <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  );
};
