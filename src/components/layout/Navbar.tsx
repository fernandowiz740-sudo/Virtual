import React from 'react';
import { UserProfile, ActiveTab } from '../../types';
import { Sparkles, ShieldCheck, LogOut, CreditCard, ArrowRightLeft, Zap } from 'lucide-react';
import { EXCHANGE_RATE_USD_TO_MZN } from '../../lib/formatters';

interface NavbarProps {
  userProfile: UserProfile;
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  userProfile,
  activeTab,
  onNavigate,
  onLogout
}) => {
  const userInitials = userProfile.displayName 
    ? userProfile.displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'RP';

  return (
    <header className="sticky top-0 z-30 bg-[#090a0f]/90 backdrop-blur-2xl border-b border-white/[0.07] px-4 sm:px-8 py-3.5">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* RedotPay Brand */}
        <div 
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-3 cursor-pointer select-none group"
        >
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#e50914] via-[#ff2d55] to-[#ff4d6d] p-0.5 shadow-lg shadow-red-500/25 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-[#0d0e14] rounded-[10px] flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-[#ff334b]" />
              </div>
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#090a0f]" />
          </div>

          <div>
            <div className="font-black text-lg tracking-tight text-white flex items-center gap-1">
              <span>CTIA</span>
              <span className="text-[#ff334b]">PAY</span>
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.2 rounded-full ml-1">
                VIP
              </span>
            </div>
            <div className="text-[10px] text-zinc-400 font-mono tracking-wider -mt-0.5 flex items-center gap-1.5">
              <span>Global Virtual Visa/Mastercard</span>
            </div>
          </div>
        </div>

        {/* Live Market & User Profile */}
        <div className="flex items-center gap-3">
          {/* Live Currency Ticker */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900/80 border border-white/[0.08] text-xs font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-zinc-400">1 USD =</span>
            <span className="text-white font-bold">{EXCHANGE_RATE_USD_TO_MZN}.00 MT</span>
            <span className="text-[10px] text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded font-sans font-bold">M-Pesa</span>
          </div>

          {/* User Account */}
          <div 
            onClick={() => onNavigate('profile')}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-zinc-900/60 hover:bg-zinc-900 border border-white/[0.08] hover:border-red-500/30 cursor-pointer transition select-none"
          >
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-zinc-100 leading-tight truncate max-w-[130px]">
                {userProfile.displayName || userProfile.email?.split('@')[0] || 'Minha Conta'}
              </p>
              <p className="text-[9px] text-emerald-400 font-mono tracking-wider font-semibold">
                VERIFICADO 3DS
              </p>
            </div>

            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-red-600 to-rose-500 p-0.5 shadow-md shadow-red-500/10">
              <div className="w-full h-full rounded-full bg-zinc-950 flex items-center justify-center text-xs font-extrabold text-white">
                {userInitials}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Encerrar Sessão"
            className="p-2 rounded-xl bg-zinc-900 hover:bg-red-950/40 hover:text-red-400 text-zinc-400 border border-white/[0.08] hover:border-red-500/40 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

