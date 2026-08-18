import React, { useState } from 'react';
import { UserProfile, VirtualCard } from '../../types';
import { 
  formatUSD, 
  formatMZN, 
  convertUsdToMzn, 
  convertMznToUsd,
  EXCHANGE_RATE_USD_TO_MZN,
  CARD_CREATION_FEE_USD 
} from '../../lib/formatters';
import { 
  Wallet, 
  ArrowRightLeft, 
  Smartphone, 
  CreditCard, 
  TrendingUp, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Zap, 
  Coins, 
  Plus, 
  Lock,
  Sparkles,
  ArrowUpRight,
  CheckCircle2
} from 'lucide-react';

interface AssetsViewProps {
  userProfile: UserProfile;
  cards: VirtualCard[];
  onOpenDeposit?: () => void;
  onOpenCreateCard?: () => void;
  onNavigateToCards?: () => void;
}

export const AssetsView: React.FC<AssetsViewProps> = ({
  userProfile,
  cards,
  onOpenDeposit,
  onOpenCreateCard,
  onNavigateToCards
}) => {
  const [hideBalance, setHideBalance] = useState(false);
  const [calcInputMt, setCalcInputMt] = useState<string>('660');

  const calcMtNum = parseFloat(calcInputMt) || 0;
  const calcUsdVal = convertMznToUsd(calcMtNum);

  const totalCardsBalance = cards.reduce((acc, c) => acc + Math.max(0, c.monthlyLimit - c.spentAmount), 0);

  // Asset list items
  const assets = [
    {
      symbol: 'USD',
      name: 'Dólar Americano (Carteira Principal)',
      badge: 'Fiat • Base',
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      balanceUsd: userProfile.totalBalance,
      balanceLocal: `${formatMZN(convertUsdToMzn(userProfile.totalBalance))}`,
      rate: `1 USD = ${EXCHANGE_RATE_USD_TO_MZN} MT`,
      iconBg: 'bg-emerald-500/20 text-emerald-400',
      tag: 'Ativo para Cartões'
    },
    {
      symbol: 'MZN',
      name: 'Metical Moçambicano (M-Pesa)',
      badge: 'Local • Instantâneo',
      badgeColor: 'bg-red-500/10 text-red-400 border-red-500/20',
      balanceUsd: userProfile.totalBalance,
      balanceLocal: `${formatMZN(convertUsdToMzn(userProfile.totalBalance))}`,
      rate: `66 MT = 1.00 USD`,
      iconBg: 'bg-red-500/20 text-[#ff334b]',
      tag: 'Canal M-Pesa Direct'
    },
    {
      symbol: 'USDT',
      name: 'Tether USD (TRC20 / ERC20)',
      badge: 'Stablecoin 1:1',
      badgeColor: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
      balanceUsd: userProfile.totalBalance,
      balanceLocal: `${userProfile.totalBalance.toFixed(2)} USDT`,
      rate: '1 USDT = $1.00 USD',
      iconBg: 'bg-teal-500/20 text-teal-400',
      tag: 'Paridade Dólar'
    },
    {
      symbol: 'CARD-POOL',
      name: 'Crédito Alocado em Cartões Virtuais',
      badge: 'Virtual Cards',
      badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      balanceUsd: totalCardsBalance,
      balanceLocal: `${formatMZN(convertUsdToMzn(totalCardsBalance))}`,
      rate: `${cards.length} Cartões Ativos`,
      iconBg: 'bg-purple-500/20 text-purple-400',
      tag: '3D Secure 2.0'
    }
  ];

  return (
    <div id="assets-view" className="space-y-6 pb-24 max-w-5xl mx-auto px-4 sm:px-8 pt-2">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-zinc-950 via-[#12141c] to-zinc-950 border border-white/[0.08] p-5 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-[#ff334b]">
              <Wallet className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-black text-white uppercase tracking-tight">Meus Ativos & Carteira</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-1.5">
            Gestão multimoeda de saldo disponível em Dólar (USD) e liquidez em Meticais (MT)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenDeposit && (
            <button
              type="button"
              onClick={onOpenDeposit}
              className="flex items-center gap-1.5 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white px-4 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-red-600/30 transition active:scale-95"
            >
              <Smartphone className="w-4 h-4" />
              Recarregar M-Pesa
            </button>
          )}

          {onOpenCreateCard && (
            <button
              type="button"
              onClick={onOpenCreateCard}
              className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-white/[0.08] transition active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              Novo Cartão ($9)
            </button>
          )}
        </div>
      </div>

      {/* Hero Asset Value Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Net Worth Card */}
        <div className="md:col-span-2 bg-gradient-to-br from-[#13151f] via-zinc-950 to-[#0d0e14] border border-white/[0.08] p-6 rounded-2xl shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-44 h-44 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-widest">Saldo Total de Ativos</span>
              <button
                type="button"
                onClick={() => setHideBalance(!hideBalance)}
                className="text-zinc-500 hover:text-zinc-300 transition"
              >
                {hideBalance ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              100% Líquido
            </span>
          </div>

          <div className="mt-3">
            <p className="text-3xl sm:text-4xl font-black font-mono text-white tracking-tight">
              {hideBalance ? '••••••••' : formatUSD(userProfile.totalBalance)}
            </p>
            <p className="text-sm font-mono text-[#ff334b] font-bold mt-1">
              ≈ {hideBalance ? '••••••••' : formatMZN(convertUsdToMzn(userProfile.totalBalance))}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-white/[0.06] text-xs font-mono">
            <div>
              <span className="text-[10px] text-zinc-500 uppercase block">Cotação Garantida:</span>
              <span className="font-bold text-white">1 USD = {EXCHANGE_RATE_USD_TO_MZN}.00 MT</span>
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase block">Emissão de Cartão:</span>
              <span className="font-bold text-zinc-200">${CARD_CREATION_FEE_USD}.00 USD ({CARD_CREATION_FEE_USD * EXCHANGE_RATE_USD_TO_MZN} MT)</span>
            </div>
          </div>
        </div>

        {/* Currency Converter Quick Tool */}
        <div className="bg-zinc-900/60 border border-white/[0.08] p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ArrowRightLeft className="w-4 h-4 text-[#ff334b]" />
              <span className="text-xs font-black uppercase text-zinc-200 tracking-wider">Simulador de Conversão</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
              Calcule quanto receberá em USD ao recarregar via M-Pesa:
            </p>
          </div>

          <div className="space-y-3 my-3">
            <div>
              <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold block mb-1">Valor em Meticais (MT)</label>
              <input
                type="number"
                value={calcInputMt}
                onChange={(e) => setCalcInputMt(e.target.value)}
                min="66"
                step="66"
                className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-red-500/60"
                placeholder="Ex: 660"
              />
            </div>

            <div className="p-3 bg-zinc-950/80 rounded-xl border border-white/[0.06] text-xs font-mono flex items-center justify-between">
              <span className="text-zinc-400">Total em USD:</span>
              <span className="font-black text-emerald-400 text-sm">{formatUSD(calcUsdVal)}</span>
            </div>
          </div>

          {onOpenDeposit && (
            <button
              type="button"
              onClick={onOpenDeposit}
              className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#ff334b]" />
              Depositar este valor
            </button>
          )}
        </div>
      </div>

      {/* Asset Breakdown Table / Cards */}
      <div className="bg-zinc-900/60 border border-white/[0.08] rounded-2xl overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between bg-zinc-900/40">
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-zinc-200">Detalhamento dos Ativos</h3>
            <p className="text-[11px] text-zinc-500 font-mono mt-0.5">Saldo disponível para gastos, conversão e pagamentos</p>
          </div>
          <span className="text-xs font-mono text-zinc-400 font-semibold">{assets.length} Ativos</span>
        </div>

        <div className="divide-y divide-white/[0.04]">
          {assets.map((asset) => (
            <div key={asset.symbol} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition">
              <div className="flex items-center gap-3.5">
                <div className={`w-10 h-10 rounded-2xl ${asset.iconBg} flex items-center justify-center font-mono font-black text-xs shrink-0 shadow-inner`}>
                  {asset.symbol.slice(0, 3)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{asset.name}</span>
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-md border ${asset.badgeColor}`}>
                      {asset.badge}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-400 mt-0.5 font-mono">
                    <span>Taxa: <strong className="text-zinc-300">{asset.rate}</strong></span>
                    <span>•</span>
                    <span className="text-emerald-400">{asset.tag}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-5">
                <div className="text-left sm:text-right">
                  <p className="font-mono font-black text-white text-base">
                    {hideBalance ? '••••••••' : formatUSD(asset.balanceUsd)}
                  </p>
                  <p className="font-mono text-[11px] text-zinc-500">
                    {hideBalance ? '••••••••' : asset.balanceLocal}
                  </p>
                </div>

                <div className="shrink-0">
                  {asset.symbol === 'USD' || asset.symbol === 'MZN' ? (
                    onOpenDeposit && (
                      <button
                        type="button"
                        onClick={onOpenDeposit}
                        className="py-1.5 px-3 bg-red-500/10 hover:bg-red-500/20 text-[#ff334b] border border-red-500/25 rounded-xl text-xs font-bold transition flex items-center gap-1"
                      >
                        Recarregar
                      </button>
                    )
                  ) : asset.symbol === 'CARD-POOL' ? (
                    onNavigateToCards && (
                      <button
                        type="button"
                        onClick={onNavigateToCards}
                        className="py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/[0.08] rounded-xl text-xs font-bold transition flex items-center gap-1"
                      >
                        Ver Cartões
                      </button>
                    )
                  ) : (
                    <span className="text-[11px] font-mono text-zinc-500 bg-zinc-950 px-2 py-1 rounded-lg border border-white/[0.05]">
                      Paridade 1:1
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security & Reserves Notice */}
      <div className="bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-5 text-xs text-zinc-400 flex items-start gap-3 shadow-xl">
        <ShieldCheck className="w-5 h-5 text-[#ff334b] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="block text-zinc-200 font-bold">Custódia & Prova de Reservas 1:1</strong>
          <p className="text-[11px] leading-relaxed text-zinc-400 font-sans">
            Todos os saldos em Dólar (USD) e Meticais (MT) contam com garantia de liquidez integral e integração direta com a API Paymoz para operações financeiras 24/7 sem intermediação de terceiros.
          </p>
        </div>
      </div>
    </div>
  );
};
