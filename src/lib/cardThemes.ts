import { CardTheme, CardThemeId } from '../types';

export const CARD_THEMES: Record<CardThemeId, CardTheme> = {
  'redotpay-crimson': {
    id: 'redotpay-crimson',
    name: 'RedotPay Signature (Crimson & Carbon)',
    gradient: 'from-[#d90429] via-[#b5001d] to-[#120005]',
    accent: '#ff4d6d',
    textClass: 'text-white',
    chipColor: '#ffe066',
    pattern: 'radial-gradient(circle at 85% 15%, rgba(255, 77, 109, 0.4), transparent 45%), linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(0, 0, 0, 0.6) 100%)'
  },
  'black-metal': {
    id: 'black-metal',
    name: 'RedotPay VIP Black Metal',
    gradient: 'from-[#1b1d24] via-[#0d0f14] to-[#050608]',
    accent: '#e63946',
    textClass: 'text-zinc-100',
    chipColor: '#d4af37',
    pattern: 'radial-gradient(circle at 75% 25%, rgba(230, 57, 70, 0.25), transparent 50%), linear-gradient(125deg, rgba(255, 255, 255, 0.08) 0%, transparent 80%)'
  },
  'obsidian': {
    id: 'obsidian',
    name: 'Obsidian Black',
    gradient: 'from-zinc-950 via-neutral-900 to-zinc-900',
    accent: '#f59e0b',
    textClass: 'text-zinc-100',
    chipColor: '#fbbf24',
    pattern: 'radial-gradient(circle at 80% 20%, rgba(245, 158, 11, 0.15), transparent 40%), linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, transparent 100%)'
  },
  'gold-titanium': {
    id: 'gold-titanium',
    name: 'Titanium Gold',
    gradient: 'from-amber-900 via-yellow-800 to-stone-900',
    accent: '#fef08a',
    textClass: 'text-amber-50',
    chipColor: '#fef08a',
    pattern: 'radial-gradient(circle at 20% 80%, rgba(250, 204, 21, 0.25), transparent 45%), linear-gradient(45deg, rgba(254, 240, 138, 0.1) 0%, transparent 70%)'
  },
  'cyber-neon': {
    id: 'cyber-neon',
    name: 'Cyber Neon',
    gradient: 'from-slate-950 via-cyan-950 to-blue-950',
    accent: '#06b6d4',
    textClass: 'text-cyan-50',
    chipColor: '#22d3ee',
    pattern: 'radial-gradient(circle at 75% 30%, rgba(6, 182, 212, 0.25), transparent 50%), linear-gradient(120deg, rgba(59, 130, 246, 0.15) 0%, transparent 80%)'
  },
  'royal-violet': {
    id: 'royal-violet',
    name: 'Royal Purple',
    gradient: 'from-purple-950 via-indigo-950 to-slate-950',
    accent: '#c084fc',
    textClass: 'text-purple-50',
    chipColor: '#e879f9',
    pattern: 'radial-gradient(circle at 30% 20%, rgba(192, 132, 252, 0.2), transparent 45%), linear-gradient(145deg, rgba(232, 121, 249, 0.12) 0%, transparent 75%)'
  },
  'emerald-vault': {
    id: 'emerald-vault',
    name: 'Emerald Vault',
    gradient: 'from-emerald-950 via-teal-950 to-zinc-950',
    accent: '#34d399',
    textClass: 'text-emerald-50',
    chipColor: '#6ee7b7',
    pattern: 'radial-gradient(circle at 80% 80%, rgba(52, 211, 153, 0.2), transparent 40%), linear-gradient(135deg, rgba(20, 184, 166, 0.1) 0%, transparent 60%)'
  },
  'sunset-rose': {
    id: 'sunset-rose',
    name: 'Sunset Rose Gold',
    gradient: 'from-rose-950 via-pink-950 to-neutral-950',
    accent: '#fb7185',
    textClass: 'text-rose-50',
    chipColor: '#fda4af',
    pattern: 'radial-gradient(circle at 20% 20%, rgba(251, 113, 133, 0.2), transparent 50%), linear-gradient(160deg, rgba(244, 63, 94, 0.15) 0%, transparent 70%)'
  },
  'frost-silver': {
    id: 'frost-silver',
    name: 'Platinum Silver',
    gradient: 'from-slate-800 via-zinc-700 to-slate-900',
    accent: '#e2e8f0',
    textClass: 'text-slate-100',
    chipColor: '#cbd5e1',
    pattern: 'radial-gradient(circle at 60% 40%, rgba(255, 255, 255, 0.18), transparent 50%), linear-gradient(135deg, rgba(203, 213, 225, 0.1) 0%, transparent 100%)'
  }
};
