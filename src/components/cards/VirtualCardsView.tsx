import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VirtualCard, KYCStatus } from '../../types';
import { InteractiveCard3D } from './InteractiveCard3D';
import { NewCardModal } from './NewCardModal';
import { 
  formatUSD, 
  formatMZN, 
  convertUsdToMzn, 
  formatDateBR,
  CARD_CREATION_FEE_USD,
  EXCHANGE_RATE_USD_TO_MZN
} from '../../lib/formatters';
import { 
  Plus, 
  ShieldAlert, 
  Trash2, 
  CreditCard, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  Sliders,
  Smartphone,
  ShieldCheck,
  Globe
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface VirtualCardsViewProps {
  cards: VirtualCard[];
  userName: string;
  currentBalance?: number;
  kycStatus?: KYCStatus;
  onOpenKYC?: () => void;
  onOpenDeposit?: () => void;
  onToggleFreeze: (id: string) => void;
  onRegenerateCVV: (id: string) => void;
  onDeleteCard: (id: string) => void;
  onUpdateLimit: (id: string, limit: number) => void;
  onCreateCard: (cardData: Omit<VirtualCard, 'id' | 'userId' | 'createdAt' | 'usedCount' | 'spentAmount'>) => void;
}

export const VirtualCardsView: React.FC<VirtualCardsViewProps> = ({
  cards,
  userName,
  currentBalance = 0,
  kycStatus = 'unverified',
  onOpenKYC,
  onOpenDeposit,
  onToggleFreeze,
  onRegenerateCVV,
  onDeleteCard,
  onUpdateLimit,
  onCreateCard
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLimitId, setEditingLimitId] = useState<string | null>(null);
  const [tempLimit, setTempLimit] = useState<number>(250);

  const activeCard = cards[selectedIndex] || cards[0];

  const handleCardCreated = (cardData: any) => {
    onCreateCard(cardData);
    setSelectedIndex(0);
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {}
  };

  const handlePrevCard = () => {
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : cards.length - 1));
  };

  const handleNextCard = () => {
    setSelectedIndex((prev) => (prev < cards.length - 1 ? prev + 1 : 0));
  };

  return (
    <div id="virtual-cards-view" className="space-y-6 pb-24 max-w-5xl mx-auto px-4 sm:px-8 pt-2">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-zinc-950 via-[#12141c] to-zinc-950 border border-white/[0.08] p-5 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-[#ff334b]">
              <CreditCard className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-black text-white uppercase tracking-tight">Cartões Virtuais Internacionais</h1>
            <span className="bg-red-500/15 text-[#ff334b] text-[11px] px-2.5 py-0.5 rounded-full font-mono font-bold border border-red-500/30">
              {cards.length} ATIVOS
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1.5">
            Cartões virtuais globais em USD vinculados ao seu saldo M-Pesa • Emissão: <strong className="text-white">${CARD_CREATION_FEE_USD}.00 USD ({CARD_CREATION_FEE_USD * EXCHANGE_RATE_USD_TO_MZN} MT)</strong>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onOpenDeposit && (
            <button
              type="button"
              onClick={onOpenDeposit}
              className="inline-flex items-center justify-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 border border-white/[0.08] text-zinc-200 px-3.5 py-2.5 rounded-xl font-bold text-xs transition shrink-0 active:scale-95"
            >
              <Smartphone className="w-4 h-4 text-[#ff334b]" />
              Recarregar M-Pesa
            </button>
          )}

          <button
            type="button"
            id="btn-open-create-card-modal"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white px-4 py-2.5 rounded-xl font-black text-xs shadow-lg shadow-red-600/30 transition shrink-0 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Criar Novo Cartão ($9)
          </button>
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="text-center py-16 bg-zinc-900/60 border border-white/[0.08] rounded-2xl p-6 shadow-xl">
          <div className="w-16 h-16 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4 text-[#ff334b] shadow-inner">
            <CreditCard className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">Nenhum Cartão Virtual Emitido</h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto mt-1 mb-6 leading-relaxed font-sans">
            Recarregue sua carteira via M-Pesa (1 USD = 66 MT) e emita seu primeiro cartão virtual internacional para pagamentos online sem restrições em lojas mundiais.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {onOpenDeposit && (
              <button
                type="button"
                onClick={onOpenDeposit}
                className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2"
              >
                <Smartphone className="w-4 h-4 text-[#ff334b]" />
                Recarregar via M-Pesa
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white px-5 py-2.5 rounded-xl text-xs font-black transition shadow-lg shadow-red-600/30 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Emitir Cartão ($9.00 USD)
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main 3D Card Display & Controls (Left/Center) */}
          <div className="lg:col-span-7 flex flex-col items-center">
            {/* Card Carousel Navigation */}
            {cards.length > 1 && (
              <div className="flex items-center justify-between w-full max-w-[390px] mb-3 text-xs text-zinc-400">
                <button
                  type="button"
                  id="btn-prev-card"
                  onClick={handlePrevCard}
                  className="p-2 rounded-xl bg-zinc-900 border border-white/[0.08] hover:bg-zinc-800 hover:text-white transition flex items-center gap-1 font-bold text-xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>

                <div className="flex items-center gap-1.5">
                  {cards.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      className={`h-2 rounded-full transition-all ${
                        selectedIndex === idx ? 'w-6 bg-[#ff334b]' : 'w-2 bg-zinc-700 hover:bg-zinc-600'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  id="btn-next-card"
                  onClick={handleNextCard}
                  className="p-2 rounded-xl bg-zinc-900 border border-white/[0.08] hover:bg-zinc-800 hover:text-white transition flex items-center gap-1 font-bold text-xs"
                >
                  <span>Próximo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* 3D Interactive Card */}
            <AnimatePresence mode="wait">
              {activeCard && (
                <motion.div
                  key={activeCard.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="w-full"
                >
                  <InteractiveCard3D
                    card={activeCard}
                    onToggleFreeze={onToggleFreeze}
                    onRegenerateCVV={onRegenerateCVV}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Card Management & Details Panel (Right) */}
          {activeCard && (
            <div className="lg:col-span-5 space-y-4">
              {/* Detailed Specs Card */}
              <div className="bg-zinc-900/60 border border-white/[0.08] rounded-2xl p-5 text-zinc-200 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                  <span className="text-xs font-black uppercase tracking-widest text-zinc-200 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#ff334b]" />
                    Parâmetros do Cartão
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">ID: {activeCard.id.slice(0, 10)}</span>
                </div>

                <div className="space-y-3 pt-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Bandeira / Tipo:</span>
                    <span className="font-bold text-white uppercase">{activeCard.cardType} ({activeCard.brand})</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Data de Emissão:</span>
                    <span className="text-zinc-300 font-mono">{formatDateBR(activeCard.createdAt)}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Estado de Segurança:</span>
                    <span className={`font-bold px-2 py-0.5 rounded-md text-[10px] font-mono border ${
                      activeCard.isFrozen 
                        ? 'bg-red-500/10 text-red-300 border-red-500/25' 
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                    }`}>
                      {activeCard.isFrozen ? 'BLOQUEADO' : 'ONLINE & ATIVO'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Transações no Histórico:</span>
                    <span className="font-mono font-bold text-white">{activeCard.usedCount} operações</span>
                  </div>

                  {/* Limit Adjustment Section */}
                  <div className="pt-3 border-t border-white/[0.06]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-zinc-400 font-medium">Limite Mensal (USD):</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingLimitId === activeCard.id) {
                            onUpdateLimit(activeCard.id, tempLimit);
                            setEditingLimitId(null);
                          } else {
                            setEditingLimitId(activeCard.id);
                            setTempLimit(activeCard.monthlyLimit);
                          }
                        }}
                        className="text-[11px] text-[#ff334b] hover:text-red-300 flex items-center gap-1 font-bold"
                      >
                        <Sliders className="w-3.5 h-3.5" />
                        {editingLimitId === activeCard.id ? 'Salvar Limite' : 'Alterar Limite'}
                      </button>
                    </div>

                    {editingLimitId === activeCard.id ? (
                      <div className="space-y-2.5 bg-zinc-950 p-3.5 rounded-xl border border-white/[0.08]">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-zinc-400">Novo Limite:</span>
                          <span className="text-[#ff334b] font-black">{formatUSD(tempLimit)} ({formatMZN(convertUsdToMzn(tempLimit))})</span>
                        </div>
                        <input
                          type="range"
                          min="20"
                          max="3000"
                          step="10"
                          value={tempLimit}
                          onChange={(e) => setTempLimit(Number(e.target.value))}
                          className="w-full accent-[#ff334b] cursor-pointer h-1.5 bg-zinc-800 rounded-lg"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-xs bg-zinc-950/70 px-3.5 py-2.5 rounded-xl border border-white/[0.06]">
                        <span className="text-zinc-400">Disponível no Cartão:</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {formatUSD(Math.max(0, activeCard.monthlyLimit - activeCard.spentAmount))} ({formatMZN(convertUsdToMzn(Math.max(0, activeCard.monthlyLimit - activeCard.spentAmount)))})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Delete Card Button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      id={`btn-delete-card-${activeCard.id}`}
                      onClick={() => {
                        if (confirm(`Tem certeza que deseja revogar o cartão "${activeCard.label}"?`)) {
                          onDeleteCard(activeCard.id);
                          setSelectedIndex(0);
                        }
                      }}
                      className="w-full py-2.5 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      Revogar / Excluir Cartão
                    </button>
                  </div>
                </div>
              </div>

              {/* Security Protocol Box */}
              <div className="bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-4 text-xs text-zinc-400 flex items-start gap-3 shadow-xl">
                <ShieldCheck className="w-5 h-5 text-[#ff334b] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <strong className="block text-zinc-200 font-bold">Proteção 3D Secure & Anti-Fraude</strong>
                  <p className="text-[11px] leading-relaxed text-zinc-400 font-sans">
                    Transações com saldo insuficiente ou em cartões bloqueados são recusadas na hora sem qualquer cobrança.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Card Modal */}
      <NewCardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userName={userName}
        currentBalance={currentBalance}
        kycStatus={kycStatus}
        onOpenKYC={onOpenKYC}
        onOpenDeposit={onOpenDeposit}
        onCreateCard={handleCardCreated}
      />
    </div>
  );
};
