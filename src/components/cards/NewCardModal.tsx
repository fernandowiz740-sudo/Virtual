import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CardBrand, CardThemeId, CardType, VirtualCard, KYCStatus } from '../../types';
import { CARD_THEMES } from '../../lib/cardThemes';
import { 
  generateRandomCardNumber, 
  generateCVV, 
  generateExpiry, 
  CARD_CREATION_FEE_USD,
  EXCHANGE_RATE_USD_TO_MZN,
  formatUSD, 
  formatMZN, 
  convertUsdToMzn 
} from '../../lib/formatters';
import { 
  X, 
  Sparkles, 
  Shield, 
  Check, 
  Zap, 
  AlertCircle, 
  Smartphone,
  ShieldCheck,
  Lock,
  ArrowRight
} from 'lucide-react';

interface NewCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  currentBalance: number;
  kycStatus?: KYCStatus;
  onOpenKYC?: () => void;
  onOpenDeposit?: () => void;
  onCreateCard: (cardData: Omit<VirtualCard, 'id' | 'userId' | 'createdAt' | 'usedCount' | 'spentAmount'>) => void;
}

export const NewCardModal: React.FC<NewCardModalProps> = ({
  isOpen,
  onClose,
  userName,
  currentBalance,
  kycStatus = 'unverified',
  onOpenKYC,
  onOpenDeposit,
  onCreateCard
}) => {
  const [label, setLabel] = useState('Compras Online & Assinaturas');
  const [cardType, setCardType] = useState<CardType>('credit');
  const [brand, setBrand] = useState<CardBrand>('mastercard');
  const [theme, setTheme] = useState<CardThemeId>('redotpay-crimson');
  const [monthlyLimit, setMonthlyLimit] = useState(150);
  const [isSingleUse, setIsSingleUse] = useState(false);

  if (!isOpen) return null;

  const isKYCVerified = kycStatus === 'verified';
  const hasSufficientBalance = currentBalance >= CARD_CREATION_FEE_USD;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isKYCVerified) {
      if (onOpenKYC) {
        onClose();
        onOpenKYC();
      }
      return;
    }
    if (!hasSufficientBalance) return;

    const expiry = generateExpiry();
    const cardNumber = generateRandomCardNumber(brand);
    const cvv = generateCVV();

    onCreateCard({
      label: label.trim() || 'Cartão Virtual',
      cardholderName: (userName || 'USUÁRIO').toUpperCase(),
      cardNumber,
      expiryMonth: expiry.month,
      expiryYear: expiry.year,
      cvv,
      cardType,
      brand,
      theme,
      monthlyLimit: Number(monthlyLimit),
      isSingleUse,
      isFrozen: false,
      maxUses: isSingleUse ? 1 : undefined
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[#0e1017] border border-white/[0.08] rounded-3xl w-full max-w-lg p-6 text-zinc-100 shadow-2xl my-8 relative"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-[#ff334b]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white uppercase tracking-wider">Emitir Novo Cartão Virtual</h2>
              <p className="text-[11px] text-zinc-400 font-mono">Tokens de pagamento criptografados em Dólar (USD)</p>
            </div>
          </div>
          <button
            type="button"
            id="btn-close-newcard-modal"
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition border border-white/[0.06]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* KYC Mandatory Verification Notice */}
        {!isKYCVerified && (
          <div className="mt-4 p-4 bg-red-950/40 border border-red-500/40 rounded-2xl text-xs space-y-3">
            <div className="flex items-start gap-2.5 text-rose-300">
              <ShieldCheck className="w-5 h-5 text-[#ff334b] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-white font-bold uppercase text-[11px]">Verificação KYC Obrigatória</strong>
                <p className="text-zinc-300 text-[11px] leading-relaxed mt-0.5 font-sans">
                  Por conformidade regulatória e segurança financeira, a emissão de cartões virtuais exige verificação de identidade (Nível 2).
                </p>
              </div>
            </div>

            {onOpenKYC && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenKYC();
                }}
                className="w-full py-2.5 px-3 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 active:scale-98"
              >
                <span>Verificar Identidade Agora (KYC)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Issuance Fee Banner */}
        <div className="mt-4 p-3 bg-zinc-950 rounded-2xl border border-white/[0.06] flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#ff334b]" />
            <span className="text-zinc-300">Taxa de Emissão do Cartão:</span>
          </div>
          <div className="text-right">
            <span className="text-white font-bold">{formatUSD(CARD_CREATION_FEE_USD)}</span>
            <span className="text-[#ff334b] text-[11px] ml-1">({formatMZN(convertUsdToMzn(CARD_CREATION_FEE_USD))})</span>
          </div>
        </div>

        {/* Insufficient Balance Notice */}
        {isKYCVerified && !hasSufficientBalance && (
          <div className="mt-3 p-3.5 bg-red-950/40 border border-red-500/30 rounded-2xl text-xs space-y-2.5">
            <div className="flex items-start gap-2 text-rose-300 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>
                Saldo insuficiente para emitir o cartão. Saldo atual: <strong>{formatUSD(currentBalance)}</strong>. É necessário recarregar no mínimo <strong>$9.00 USD (594 MT)</strong>.
              </span>
            </div>

            {onOpenDeposit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDeposit();
                }}
                className="w-full py-2 px-3 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
              >
                <Smartphone className="w-3.5 h-3.5" />
                Fazer Recarga via M-Pesa (594 MT)
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Label / Apelido */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5 font-mono uppercase text-[10px]">
              Apelido do Cartão
            </label>
            <input
              type="text"
              id="input-card-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Ex: Assinaturas AWS, Spotify, Compras Internacionais"
              required
              className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-red-500/60"
            />
          </div>

          {/* Card Type & Brand Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 font-mono uppercase text-[10px]">
                Tipo de Cartão
              </label>
              <select
                id="select-card-type"
                value={cardType}
                onChange={(e) => setCardType(e.target.value as CardType)}
                className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl px-3 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-red-500/60"
              >
                <option value="credit">Crédito Internacional</option>
                <option value="debit">Débito em USD</option>
                <option value="prepaid">Pré-pago</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 font-mono uppercase text-[10px]">
                Bandeira
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-zinc-950 p-1 rounded-xl border border-white/[0.08]">
                {(['mastercard', 'visa', 'elo'] as CardBrand[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBrand(b)}
                    className={`py-1.5 text-xs font-bold rounded-lg uppercase transition ${
                      brand === b ? 'bg-zinc-800 text-[#ff334b] shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Monthly Limit in USD */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-300 mb-1.5 font-mono">
              <span className="uppercase text-[10px]">Limite Mensal do Cartão</span>
              <div className="text-right">
                <span className="text-[#ff334b] text-sm font-bold">{formatUSD(monthlyLimit)}</span>
                <span className="text-zinc-500 text-[11px] ml-1">({formatMZN(convertUsdToMzn(monthlyLimit))})</span>
              </div>
            </div>
            <input
              type="range"
              id="input-card-limit-slider"
              min="10"
              max="1000"
              step="10"
              value={monthlyLimit}
              onChange={(e) => setMonthlyLimit(Number(e.target.value))}
              className="w-full accent-[#ff334b] cursor-pointer h-2 bg-zinc-950 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-zinc-500 mt-1 font-mono">
              <span>$10 USD</span>
              <span>$500 USD</span>
              <span>$1.000 USD</span>
            </div>
          </div>

          {/* Theme Selection */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-2 font-mono uppercase text-[10px]">
              Tema & Acabamento Visual
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {(Object.keys(CARD_THEMES) as CardThemeId[]).map((themeId) => {
                const t = CARD_THEMES[themeId];
                const isSelected = theme === themeId;
                return (
                  <button
                    key={themeId}
                    type="button"
                    onClick={() => setTheme(themeId)}
                    title={t.name}
                    className={`relative aspect-square rounded-xl p-1 flex items-center justify-center border transition-all ${
                      isSelected ? 'border-[#ff334b] ring-2 ring-red-500/40 scale-105' : 'border-white/[0.06] hover:border-white/[0.12]'
                    }`}
                  >
                    <div className={`w-full h-full rounded-lg bg-gradient-to-br ${t.gradient} flex items-center justify-center shadow-sm`}>
                      {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Single Use Toggle Option */}
          <div 
            onClick={() => setIsSingleUse(!isSingleUse)}
            className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-start gap-3 ${
              isSingleUse 
                ? 'bg-red-950/20 border-red-500/40 text-red-200' 
                : 'bg-zinc-950 border-white/[0.06] hover:border-white/[0.1] text-zinc-300'
            }`}
          >
            <div className={`mt-0.5 p-1 rounded-lg ${isSingleUse ? 'bg-[#ff334b] text-white' : 'bg-zinc-800 text-zinc-400'}`}>
              <Zap className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Cartão Descartável (Uso Único)</span>
                <input
                  type="checkbox"
                  checked={isSingleUse}
                  onChange={() => {}}
                  className="rounded text-[#ff334b] focus:ring-0 accent-[#ff334b]"
                />
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed font-sans">
                O cartão será congelado automaticamente logo após a primeira transação concluída.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-3 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs font-bold transition border border-white/[0.06]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              id="btn-confirm-create-card"
              disabled={!isKYCVerified || !hasSufficientBalance}
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-red-600/30 transition flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Shield className="w-3.5 h-3.5" />
              {!isKYCVerified ? 'KYC Obrigatório' : hasSufficientBalance ? 'Pagar $9 USD e Emitir' : 'Saldo Insuficiente'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
