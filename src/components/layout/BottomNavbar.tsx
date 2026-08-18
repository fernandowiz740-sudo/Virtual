import React from 'react';
import { motion } from 'motion/react';
import { ActiveTab } from '../../types';
import { 
  LayoutDashboard, 
  CreditCard, 
  ReceiptText, 
  Wallet, 
  User
} from 'lucide-react';

interface BottomNavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  cardsCount: number;
}

export const BottomNavbar: React.FC<BottomNavbarProps> = ({
  activeTab,
  onSelectTab,
  cardsCount
}) => {
  const navItems: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Início', icon: LayoutDashboard },
    { id: 'cards', label: 'Cartões', icon: CreditCard },
    { id: 'assets', label: 'Ativos', icon: Wallet },
    { id: 'transactions', label: 'Extrato', icon: ReceiptText },
    { id: 'profile', label: 'Perfil', icon: User }
  ];

  return (
    <nav 
      id="bottom-navbar"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#090a0f]/95 backdrop-blur-2xl border-t border-white/[0.08] px-4 py-2 safe-area-bottom shadow-2xl"
    >
      <div className="max-w-md mx-auto flex items-center justify-between">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-colors select-none ${
                isActive ? 'text-[#ff334b]' : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              {/* Active Background Pill */}
              {isActive && (
                <motion.div
                  layoutId="active-nav-pill"
                  className="absolute inset-0 bg-red-500/10 border border-red-500/20 rounded-xl -z-10"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}

              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 text-[#ff334b]' : ''}`} />
                {item.id === 'cards' && cardsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-gradient-to-r from-red-600 to-[#ff334b] text-white font-mono font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow-md shadow-red-500/30">
                    {cardsCount}
                  </span>
                )}
              </div>

              <span className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${isActive ? 'text-[#ff334b]' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
