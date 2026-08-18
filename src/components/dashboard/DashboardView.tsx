import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile, VirtualCard, Transaction, ActiveTab } from '../../types';
import { 
  formatUSD, 
  formatMZN, 
  convertUsdToMzn, 
  formatDateBR, 
  formatCardNumber,
  EXCHANGE_RATE_USD_TO_MZN,
  CARD_CREATION_FEE_USD 
} from '../../lib/formatters';
import { CARD_THEMES } from '../../lib/cardThemes';
import { 
  CreditCard, 
  TrendingUp, 
  Plus, 
  Snowflake, 
  ShoppingCart, 
  ShieldCheck, 
  Tv, 
  Utensils, 
  Car, 
  Plane, 
  Database, 
  ChevronRight, 
  Smartphone, 
  ArrowRightLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  Wallet
} from 'lucide-react';

interface DashboardViewProps {
  userProfile: UserProfile;
  cards: VirtualCard[];
  transactions: Transaction[];
  onNavigate: (tab: ActiveTab) => void;
  onOpenCreateCard: () => void;
  onOpenDeposit?: () => void;
  onOpenKYC?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  userProfile,
  cards,
  transactions,
  onNavigate,
  onOpenCreateCard,
  onOpenDeposit,
  onOpenKYC
}) => {
  const [hideBalance, setHideBalance] = useState(false);
  const totalSpentMonth = cards.reduce((acc, c) => acc + c.spentAmount, 0);
  const totalMonthlyLimits = cards.reduce((acc, c) => acc + c.monthlyLimit, 0);
  const activeCardsCount = cards.filter(c => !c.isFrozen).length;

  const recentTransactions = transactions.slice(0, 6);

  // Category breakdown
  const categoryTotals: Record<string, number> = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'streaming': 
        return <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-md text-[10px] uppercase font-bold tracking-wider">Cloud & SaaS</span>;
      case 'food': 
        return <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-md text-[10px] uppercase font-bold tracking-wider">Alimentação</span>;
      case 'transport': 
        return <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md text-[10px] uppercase font-bold tracking-wider">Transporte</span>;
      case 'travel': 
        return <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md text-[10px] uppercase font-bold tracking-wider">Viagens</span>;
      case 'shopping': 
        return <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-md text-[10px] uppercase font-bold tracking-wider">E-Commerce</span>;
      case 'utilities':
        return <span className="px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-md text-[10px] uppercase font-bold tracking-wider">Emissão de Cartão</span>;
      default: 
        return <span className="px-2 py-0.5 bg-zinc-800 text-zinc-400 border border-zinc-700 rounded-md text-[10px] uppercase font-bold tracking-wider">Geral</span>;
    }
  };

  const featuredCard = cards[0];
  const featuredTheme = featuredCard ? (CARD_THEMES[featuredCard.theme] || CARD_THEMES['redotpay-crimson']) : null;
  const limitUsagePercent = Math.min(100, Math.round((totalSpentMonth / (totalMonthlyLimits || userProfile.creditLimit || 1)) * 100));

  return (
    <div id="dashboard-view" className="space-y-6 pb-24 max-w-6xl mx-auto px-4 sm:px-8 pt-2">
      {/* Top RedotPay Live Currency & Exchange Rate Strip */}
      {userProfile.kycStatus !== 'verified' && onOpenKYC && (
        <div className="bg-gradient-to-r from-red-950/60 via-red-900/30 to-zinc-950 border border-red-500/40 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-[#ff334b] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-white">Verificação de Identidade (KYC) Obrigatória</span>
                <span className="px-2 py-0.5 bg-red-500/20 text-red-300 font-mono text-[10px] font-bold rounded-full border border-red-500/30">
                  NÍVEL 2 PENDENTE
                </span>
              </div>
              <p className="text-[11px] text-zinc-300 mt-0.5">
                Para solicitar e emitir cartões virtuais internacionais, complete sua verificação de titularidade com BI ou Passaporte.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenKYC}
            className="py-2.5 px-4 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center gap-2 shadow-lg shadow-red-600/30 active:scale-95"
          >
            <ShieldCheck className="w-4 h-4" />
            Verificar Identidade Agora
          </button>
        </div>
      )}

      {/* Top RedotPay Live Currency & Exchange Rate Strip */}
      <div className="bg-gradient-to-r from-zinc-950 via-[#12141c] to-zinc-950 border border-white/[0.08] p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-500/30 flex items-center justify-center text-[#ff334b] shrink-0 shadow-inner">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-white">Câmbio Oficial Garantido</span>
              <span className="px-2 py-0.5 bg-red-500/15 border border-red-500/30 text-[#ff334b] font-mono text-[11px] font-bold rounded-full">
                1 USD = {EXCHANGE_RATE_USD_TO_MZN}.00 MT
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                M-Pesa 24/7 Ativo
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Taxa de emissão de cartão virtual: <strong className="text-zinc-200">${CARD_CREATION_FEE_USD}.00 USD ({CARD_CREATION_FEE_USD * EXCHANGE_RATE_USD_TO_MZN} MT)</strong> • Recargas instantâneas via M-Pesa (Vodacom)
            </p>
          </div>
        </div>

        {onOpenDeposit && (
          <button
            type="button"
            id="btn-top-deposit-banner"
            onClick={onOpenDeposit}
            className="py-2.5 px-4 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black transition flex items-center gap-2 shadow-lg shadow-red-600/30 active:scale-95"
          >
            <Smartphone className="w-4 h-4" />
            Recarregar M-Pesa
          </button>
        )}
      </div>

      {/* Hero Financial Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Available Balance Tile (RedotPay Master Card Style) */}
        <div className="bg-gradient-to-b from-[#12141c] to-[#0d0e14] border border-white/[0.08] p-5 rounded-2xl shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase text-zinc-400 font-bold tracking-widest">Saldo Disponível</span>
              <button
                type="button"
                onClick={() => setHideBalance(!hideBalance)}
                className="text-zinc-500 hover:text-zinc-300 transition"
              >
                {hideBalance ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            <span className="text-[10px] font-mono font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
              USD Wallet
            </span>
          </div>

          <div className="mt-2">
            <p className="text-3xl sm:text-4xl font-black font-mono text-white tracking-tight">
              {hideBalance ? '••••••••' : formatUSD(userProfile.totalBalance)}
            </p>
            <p className="text-xs font-mono text-zinc-400 mt-1 font-semibold">
              ≈ {hideBalance ? '••••••' : formatMZN(convertUsdToMzn(userProfile.totalBalance))}
            </p>
          </div>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/[0.06]">
            <p className="text-[11px] text-emerald-400 font-mono flex items-center gap-1.5 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              M-Pesa Direct Gateway
            </p>
            <p className="text-[10px] text-zinc-400 font-mono">
              Conta: <strong className="text-zinc-200">{userProfile.accountNumber}</strong>
            </p>
          </div>
        </div>

        {/* Card Limit & Monthly Spent Tile */}
        <div className="bg-gradient-to-b from-[#12141c] to-[#0d0e14] border border-white/[0.08] p-5 rounded-2xl shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase text-zinc-400 font-bold tracking-widest">Limite Alocado em Cartões</p>
            <span className="text-[10px] font-mono text-zinc-300 font-bold bg-white/[0.05] px-2 py-0.5 rounded border border-white/[0.08]">
              {limitUsagePercent}% usado
            </span>
          </div>
          
          <div className="mt-2">
            <p className="text-3xl sm:text-4xl font-black font-mono text-white tracking-tight">
              {hideBalance ? '••••••••' : formatUSD(totalMonthlyLimits)}
            </p>
            <div className="w-full bg-zinc-800 h-2 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-red-500 to-[#ff334b] h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.max(5, limitUsagePercent)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 text-[10px] text-zinc-400 font-mono">
            <span>Gasto: <strong className="text-zinc-200">{formatUSD(totalSpentMonth)}</strong></span>
            <span>Livre: <strong className="text-zinc-200">{formatUSD(Math.max(0, totalMonthlyLimits - totalSpentMonth))}</strong></span>
          </div>
        </div>

        {/* Quick Actions & Gateway Status */}
        <div className="bg-gradient-to-b from-[#12141c] to-[#0d0e14] border border-white/[0.08] p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase text-zinc-400 font-bold tracking-widest">Status da Conta</p>
              <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" /> Verificada
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-sm font-bold text-white">Cartões Ativos: {activeCardsCount}</span>
              <span className="text-xs font-mono text-[#ff334b] font-bold">3D Secure 2.0</span>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.06]">
            <button
              type="button"
              id="btn-dashboard-new-card"
              onClick={onOpenCreateCard}
              className="flex-1 py-2.5 px-3 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 shadow-md shadow-red-600/20 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Novo Cartão ($9 USD)
            </button>
            {onOpenDeposit && (
              <button
                type="button"
                onClick={onOpenDeposit}
                className="py-2.5 px-3 bg-zinc-800 hover:bg-zinc-700 border border-white/[0.08] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#ff334b]" />
                Recarregar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main 12-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Virtual Card Spotlight & Quick Hub (Col 5) */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          {/* Card Preview */}
          {featuredCard ? (
            <div 
              className={`rounded-3xl p-6 border border-white/20 shadow-2xl relative overflow-hidden aspect-[1.58/1] flex flex-col justify-between text-white bg-gradient-to-br ${featuredTheme?.gradient || 'from-zinc-900 to-black'}`}
              style={{ backgroundImage: featuredTheme?.pattern }}
            >
              {/* Glossy reflection */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.07] to-transparent pointer-events-none" />

              <div className="flex justify-between items-start z-10">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/20">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff334b]" />
                  </div>
                  <div>
                    <span className="font-black text-xs tracking-wider uppercase block text-white">REDOTPAY</span>
                    <span className="text-[9px] text-white/70 block uppercase font-mono">{featuredCard.label}</span>
                  </div>
                </div>

                <div className="w-9 h-7 rounded-md bg-amber-400/30 border border-amber-300/50 flex items-center justify-center">
                  <div className="w-5 h-3 bg-amber-400/50 rounded-sm" />
                </div>
              </div>

              <div className="my-auto z-10">
                <p className="text-xl sm:text-2xl font-mono tracking-[0.2em] font-bold text-white drop-shadow-md">
                  {formatCardNumber(featuredCard.cardNumber, true)}
                </p>
              </div>

              <div className="flex justify-between items-end z-10">
                <div>
                  <p className="text-[8px] uppercase font-mono text-white/70 mb-0.5 tracking-widest font-semibold">Titular</p>
                  <p className="text-xs font-bold tracking-wider uppercase text-white truncate max-w-[160px]">
                    {featuredCard.cardholderName}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[8px] uppercase font-mono text-white/70 mb-0.5 tracking-widest font-semibold">Validade</p>
                  <p className="text-xs font-mono font-bold uppercase text-white">
                    {featuredCard.expiryMonth}/{featuredCard.expiryYear}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-zinc-900/60 rounded-3xl p-6 border-2 border-dashed border-zinc-800 shadow-xl relative overflow-hidden aspect-[1.58/1] flex flex-col justify-between text-white">
              <div className="flex justify-between items-start z-10">
                <div className="px-2.5 py-1 bg-red-500/10 border border-red-500/20 rounded-md text-[10px] font-bold uppercase tracking-widest text-[#ff334b]">
                  Sem Cartão Emitido
                </div>
                <CreditCard className="w-6 h-6 text-zinc-600" />
              </div>

              <div className="my-auto z-10 text-center py-2">
                <p className="text-base font-bold text-zinc-200">
                  Nenhum Cartão Virtual Ativo
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  Taxa de emissão: <strong className="text-[#ff334b]">${CARD_CREATION_FEE_USD}.00 USD (594 MT)</strong>
                </p>
              </div>

              <div className="flex items-center gap-2 z-10">
                <button
                  type="button"
                  onClick={onOpenCreateCard}
                  className="flex-1 py-2.5 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black transition shadow-md shadow-red-600/20 flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Emitir Cartão ($9)
                </button>
                {onOpenDeposit && (
                  <button
                    type="button"
                    onClick={onOpenDeposit}
                    className="py-2.5 px-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white rounded-xl text-xs font-bold transition"
                  >
                    Depositar
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Quick Settings & Navigation Box */}
          <div className="bg-zinc-900/60 border border-white/[0.08] rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-black uppercase text-zinc-400 tracking-widest">Painel de Ações</h3>
              <button 
                type="button" 
                onClick={() => onNavigate('cards')}
                className="text-[11px] uppercase font-bold text-[#ff334b] hover:underline transition"
              >
                Ver Cartões ({cards.length})
              </button>
            </div>

            <div className="space-y-2.5">
              {onOpenDeposit && (
                <div 
                  onClick={onOpenDeposit}
                  className="flex justify-between items-center p-3 bg-red-950/20 hover:bg-red-900/30 border border-red-500/25 rounded-xl cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center text-[#ff334b]">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">Recarga M-Pesa (Vodacom)</span>
                      <span className="text-[10px] text-zinc-400">1 USD = 66 MT via Gateway M-Pesa</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-white bg-[#ff334b] px-2.5 py-1 rounded-lg shadow-sm">
                    Depositar
                  </span>
                </div>
              )}

              <div 
                onClick={() => onNavigate('cards')}
                className="flex justify-between items-center p-3 bg-zinc-900/80 hover:bg-zinc-800 border border-white/[0.05] rounded-xl cursor-pointer transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-300">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-zinc-200 block">Gerenciar Cartões Virtuais</span>
                    <span className="text-[10px] text-zinc-400">Bloquear, girar CVV e limites</span>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {activeCardsCount} Online
                </span>
              </div>

              <div 
                onClick={() => onNavigate('assets')}
                className="flex justify-between items-center p-3 bg-zinc-900/80 hover:bg-zinc-800 border border-white/[0.05] rounded-xl cursor-pointer transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-amber-400">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-zinc-200 block">Meus Ativos & Carteira</span>
                    <span className="text-[10px] text-zinc-400">USD, MZN e saldos de cartões</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-500" />
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Recent Activity High Density Table (Col 7) */}
        <section className="lg:col-span-7 space-y-6">
          <div className="bg-zinc-900/60 border border-white/[0.08] rounded-2xl overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-white/[0.06] flex justify-between items-center bg-zinc-900/40">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-zinc-300">Últimas Transações</h3>
                <p className="text-[11px] text-zinc-500 font-mono mt-0.5">Extrato em tempo real com dupla moeda (USD / MT)</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  type="button" 
                  onClick={() => onNavigate('transactions')}
                  className="text-[11px] uppercase font-bold text-[#ff334b] hover:underline transition"
                >
                  Ver Extrato Completo
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-zinc-950/60 text-[10px] uppercase text-zinc-500 font-mono tracking-wider">
                  <tr>
                    <th className="px-6 py-3 font-bold">Descrição / Merchant</th>
                    <th className="px-6 py-3 font-bold">Data</th>
                    <th className="px-6 py-3 font-bold">Categoria</th>
                    <th className="px-6 py-3 font-bold text-right">Valor (USD / MT)</th>
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-white/[0.04]">
                  {recentTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-10 text-center text-zinc-500 font-mono">
                        Nenhuma transação registrada até o momento.
                      </td>
                    </tr>
                  ) : (
                    recentTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-white/[0.02] transition">
                        <td className="px-6 py-3.5 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-white/[0.06] flex items-center justify-center text-zinc-300 shrink-0">
                            {tx.type === 'income' ? <Smartphone className="w-4 h-4 text-emerald-400" /> :
                             tx.category === 'streaming' ? <Tv className="w-4 h-4 text-purple-400" /> :
                             tx.category === 'food' ? <Utensils className="w-4 h-4 text-amber-400" /> :
                             tx.category === 'transport' ? <Car className="w-4 h-4 text-blue-400" /> :
                             tx.category === 'travel' ? <Plane className="w-4 h-4 text-emerald-400" /> :
                             <ShoppingCart className="w-4 h-4 text-zinc-400" />}
                          </div>
                          <div>
                            <span className="font-bold text-zinc-100 block">{tx.title}</span>
                            <span className="text-[10px] text-zinc-500 font-mono">{tx.merchant}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 text-zinc-400 font-mono text-[11px] whitespace-nowrap">
                          {formatDateBR(tx.date)}
                        </td>
                        <td className="px-6 py-3.5">
                          {getCategoryBadge(tx.category)}
                        </td>
                        <td className={`px-6 py-3.5 text-right font-mono font-bold whitespace-nowrap ${
                          tx.type === 'income' ? 'text-emerald-400' : 'text-zinc-100'
                        }`}>
                          <div>
                            <span className="text-sm">{tx.type === 'income' ? '+' : '-'} {formatUSD(tx.amount)}</span>
                            <span className="block text-[10px] text-zinc-500 font-normal">
                              ({formatMZN(convertUsdToMzn(tx.amount))})
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Category Spending Summary */}
          <div className="bg-zinc-900/60 border border-white/[0.08] rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-black uppercase tracking-widest text-zinc-300">Distribuição de Gastos</h3>
              <span className="text-[10px] font-mono text-zinc-500 uppercase">Valores em USD</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(categoryTotals).slice(0, 4).map(([cat, total]) => (
                <div key={cat} className="p-3 bg-zinc-950/60 border border-white/[0.05] rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-zinc-400 block truncate">{cat}</span>
                  <span className="text-sm font-black font-mono text-white mt-1 block">
                    {formatUSD(total)}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {formatMZN(convertUsdToMzn(total))}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
