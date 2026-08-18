import React, { useState } from 'react';
import { motion } from 'motion/react';
import { VirtualCard } from '../../types';
import { CARD_THEMES } from '../../lib/cardThemes';
import { formatCardNumber, formatUSD } from '../../lib/formatters';
import { 
  Eye, 
  EyeOff, 
  Copy, 
  Check, 
  Snowflake, 
  ShieldCheck, 
  RotateCw, 
  QrCode, 
  Sparkles,
  Wifi,
  CreditCard,
  Lock,
  Smartphone
} from 'lucide-react';
import QRCode from 'qrcode';

interface InteractiveCard3DProps {
  card: VirtualCard;
  onToggleFreeze?: (id: string) => void;
  onRegenerateCVV?: (id: string) => void;
  showControls?: boolean;
}

export const InteractiveCard3D: React.FC<InteractiveCard3DProps> = ({
  card,
  onToggleFreeze,
  onRegenerateCVV,
  showControls = true
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showFullNumber, setShowFullNumber] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  const theme = CARD_THEMES[card.theme] || CARD_THEMES['redotpay-crimson'] || CARD_THEMES.obsidian;

  const copyToClipboard = (text: string, fieldName: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleOpenQR = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const payload = JSON.stringify({
        brand: card.brand,
        number: card.cardNumber,
        holder: card.cardholderName,
        exp: `${card.expiryMonth}/${card.expiryYear}`,
        cvv: card.cvv,
        label: card.label
      });
      const url = await QRCode.toDataURL(payload, { width: 300, margin: 2, color: { dark: '#090a0f', light: '#ffffff' } });
      setQrCodeUrl(url);
      setQrModalOpen(true);
    } catch (err) {
      console.error('Failed to generate QR', err);
    }
  };

  const progressPercent = Math.min(100, Math.round((card.spentAmount / (card.monthlyLimit || 1)) * 100));

  return (
    <div id={`virtual-card-wrapper-${card.id}`} className="flex flex-col items-center select-none w-full max-w-[390px] mx-auto">
      {/* 3D Card Container */}
      <div 
        className="w-full relative cursor-pointer group"
        style={{ perspective: 1200 }}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: 'spring', damping: 20, stiffness: 100 }}
          className="w-full relative aspect-[1.586/1] rounded-2xl shadow-2xl transition-all duration-300 group-hover:scale-[1.01]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* FRONT OF CARD */}
          <div
            className={`absolute inset-0 rounded-2xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden border border-white/20 bg-gradient-to-br ${theme.gradient} text-white shadow-2xl`}
            style={{
              backfaceVisibility: 'hidden',
              backgroundImage: theme.pattern
            }}
          >
            {/* Glossy Overlay Reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.07] to-transparent pointer-events-none" />

            {/* Frozen Overlay */}
            {card.isFrozen && (
              <div className="absolute inset-0 bg-zinc-950/85 backdrop-blur-sm z-20 flex flex-col items-center justify-center border-2 border-red-500/50 rounded-2xl">
                <div className="bg-red-500/20 p-3 rounded-full border border-red-500/50 mb-2 animate-pulse">
                  <Snowflake className="w-8 h-8 text-red-400 animate-spin" style={{ animationDuration: '10s' }} />
                </div>
                <span className="text-white font-black text-sm tracking-widest uppercase">CARTÃO BLOQUEADO</span>
                <span className="text-zinc-400 text-xs mt-0.5">Toque para desbloquear nas ações</span>
              </div>
            )}

            {/* Top Bar: RedotPay Logo / Type / Brand */}
            <div className="flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
                  <span className="w-3 h-3 rounded-full bg-[#ff334b] shadow-sm shadow-red-500" />
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="font-black tracking-tighter text-sm uppercase block text-white drop-shadow">
                      REDOTPAY
                    </span>
                    <span className="text-[8px] font-mono uppercase bg-white/20 text-white px-1 py-0.2 rounded font-bold">
                      USD
                    </span>
                  </div>
                  <span className="text-[9px] text-white/70 font-medium tracking-wide block">
                    {card.isSingleUse ? '⚡ Virtual One-Time' : 'Global Crypto/Fiat Card'}
                  </span>
                </div>
              </div>

              {/* Brand Emblem */}
              <div className="flex items-center gap-2">
                <div className="font-black text-sm tracking-widest uppercase italic text-white/95">
                  {card.brand === 'mastercard' ? (
                    <div className="flex items-center -space-x-2">
                      <div className="w-6 h-6 rounded-full bg-[#eb001b] shadow-sm opacity-95" />
                      <div className="w-6 h-6 rounded-full bg-[#f79e1b] shadow-sm opacity-95" />
                    </div>
                  ) : card.brand === 'visa' ? (
                    <span className="font-black italic text-lg tracking-tighter text-white drop-shadow-md">VISA</span>
                  ) : (
                    <span className="font-bold text-xs bg-amber-500 text-black px-1.5 py-0.5 rounded font-mono">ELO</span>
                  )}
                </div>
              </div>
            </div>

            {/* Chip & Contactless Waves */}
            <div className="flex items-center justify-between my-auto z-10">
              <div className="flex items-center gap-3">
                {/* Gold EMV Chip */}
                <div 
                  className="w-11 h-8 rounded-lg border border-amber-200/50 relative overflow-hidden shadow-inner flex items-center justify-center"
                  style={{ backgroundColor: theme.chipColor || '#fbbf24', opacity: 0.95 }}
                >
                  <div className="w-full h-[1px] bg-black/40 absolute top-2" />
                  <div className="w-full h-[1px] bg-black/40 absolute bottom-2" />
                  <div className="h-full w-[1px] bg-black/40 absolute left-3" />
                  <div className="h-full w-[1px] bg-black/40 absolute right-3" />
                  <div className="w-3 h-3 rounded-full border border-black/30" />
                </div>
                <Wifi className="w-5 h-5 text-white/80 rotate-90" />
              </div>

              {/* Apple Pay / Google Pay compatibility badge */}
              <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10 text-[9px] text-white/80 font-medium">
                <Smartphone className="w-3 h-3 text-white" />
                <span>Pay Compatible</span>
              </div>
            </div>

            {/* Card Number */}
            <div className="z-10 mt-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-base sm:text-lg tracking-[0.2em] font-bold text-white drop-shadow-md">
                  {formatCardNumber(card.cardNumber, !showFullNumber)}
                </span>
                <button
                  type="button"
                  id={`btn-copy-cardnum-${card.id}`}
                  onClick={(e) => copyToClipboard(card.cardNumber.replace(/\s+/g, ''), 'number', e)}
                  title="Copiar número"
                  className="p-1.5 rounded-lg bg-black/40 hover:bg-black/60 border border-white/15 transition text-white/90 hover:text-white"
                >
                  {copiedField === 'number' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Cardholder & Expiry */}
            <div className="flex items-end justify-between z-10 text-xs">
              <div>
                <span className="text-[8px] uppercase tracking-widest text-white/60 block font-mono">Cardholder</span>
                <span className="font-bold uppercase tracking-wider text-white truncate max-w-[170px] block text-xs">
                  {card.cardholderName}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div>
                  <span className="text-[8px] uppercase tracking-widest text-white/60 block font-mono">Expires</span>
                  <span className="font-mono font-bold text-white tracking-wider text-xs">
                    {card.expiryMonth}/{card.expiryYear}
                  </span>
                </div>
                <div>
                  <span className="text-[8px] uppercase tracking-widest text-white/60 block font-mono">CVV</span>
                  <span className="font-mono font-bold text-white tracking-wider text-xs">
                    •••
                  </span>
                </div>
              </div>
            </div>

            {/* Holographic light reflection */}
            <div className="absolute -inset-full bg-gradient-to-tr from-transparent via-white/15 to-transparent rotate-45 pointer-events-none opacity-50" />
          </div>

          {/* BACK OF CARD */}
          <div
            className={`absolute inset-0 rounded-2xl flex flex-col justify-between overflow-hidden border border-white/20 bg-gradient-to-br ${theme.gradient} text-white shadow-2xl`}
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              backgroundImage: theme.pattern
            }}
          >
            {/* Magnetic Stripe */}
            <div className="w-full h-10 bg-black/90 mt-4 border-y border-black/60" />

            {/* Signature & CVV Area */}
            <div className="px-6 py-2">
              <div className="flex items-center justify-between text-[10px] text-white/80 mb-1 font-mono">
                <span>Authorized Signature</span>
                <span className="font-bold text-[#ff334b]">Security CVV / CVC</span>
              </div>
              <div className="flex items-center">
                <div className="h-9 flex-1 bg-white/95 rounded-l-md flex items-center px-3 text-zinc-800 italic font-serif text-xs select-none">
                  {card.cardholderName}
                </div>
                <div className="h-9 w-16 bg-white text-zinc-950 font-mono font-black text-base flex items-center justify-center rounded-r-md border-l border-zinc-300 shadow-inner">
                  {card.cvv}
                </div>
                <button
                  type="button"
                  id={`btn-copy-cvv-${card.id}`}
                  onClick={(e) => copyToClipboard(card.cvv, 'cvv', e)}
                  title="Copiar CVV"
                  className="ml-2 p-2 rounded-lg bg-black/40 hover:bg-black/60 border border-white/20 text-white"
                >
                  {copiedField === 'cvv' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Footer Notice */}
            <div className="px-6 pb-4 pt-1 flex items-center justify-between text-[9px] text-white/70">
              <div className="max-w-[210px] leading-tight font-sans">
                RedotPay Global Gateway • 3D Secure 2.0 • Protegido por Tokenização
              </div>
              <div className="font-black uppercase tracking-widest text-xs text-white">
                {card.brand}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Card Info & RedotPay Quick Action Controls */}
      {showControls && (
        <div className="w-full mt-4 bg-zinc-900/80 border border-white/[0.08] rounded-2xl p-4 text-zinc-200 shadow-xl">
          {/* Label and Status */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-white uppercase">{card.label}</span>
              {card.isSingleUse && (
                <span className="text-[10px] bg-red-500/15 text-red-400 px-2 py-0.5 rounded-full font-mono font-bold border border-red-500/30">
                  DESCARTÁVEL ({card.usedCount}/{card.maxUses || 1})
                </span>
              )}
            </div>

            <button
              type="button"
              id={`btn-flip-card-${card.id}`}
              onClick={() => setIsFlipped(!isFlipped)}
              className="text-[11px] text-red-400 hover:text-red-300 flex items-center gap-1 font-bold transition"
            >
              <RotateCw className="w-3 h-3" />
              {isFlipped ? 'Ver Frente' : 'Girar (CVV)'}
            </button>
          </div>

          {/* Spending Limit Progress */}
          <div className="mb-3.5">
            <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono mb-1.5">
              <span>Gasto no mês: <strong className="text-zinc-100">{formatUSD(card.spentAmount)}</strong></span>
              <span>Limite: <strong className="text-zinc-100">{formatUSD(card.monthlyLimit)}</strong></span>
            </div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  progressPercent > 90 ? 'bg-red-500' : progressPercent > 70 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* RedotPay Quick Action Grid */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-zinc-800">
            <button
              type="button"
              id={`btn-toggle-number-view-${card.id}`}
              onClick={() => setShowFullNumber(!showFullNumber)}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-zinc-950/60 hover:bg-zinc-800 border border-white/[0.05] text-zinc-300 hover:text-white transition text-[10px] font-semibold"
            >
              {showFullNumber ? <EyeOff className="w-4 h-4 text-red-400 mb-1" /> : <Eye className="w-4 h-4 text-zinc-400 mb-1" />}
              <span>{showFullNumber ? 'Ocultar' : 'Ver Dados'}</span>
            </button>

            <button
              type="button"
              id={`btn-freeze-card-${card.id}`}
              onClick={() => onToggleFreeze && onToggleFreeze(card.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition text-[10px] font-semibold border ${
                card.isFrozen 
                  ? 'bg-red-950/40 border-red-500/40 text-red-300 hover:bg-red-900/50' 
                  : 'bg-zinc-950/60 hover:bg-zinc-800 border-white/[0.05] text-zinc-300 hover:text-white'
              }`}
            >
              <Snowflake className={`w-4 h-4 mb-1 ${card.isFrozen ? 'text-red-400' : 'text-zinc-400'}`} />
              <span>{card.isFrozen ? 'Desbloquear' : 'Bloquear'}</span>
            </button>

            <button
              type="button"
              id={`btn-regen-cvv-${card.id}`}
              onClick={() => onRegenerateCVV && onRegenerateCVV(card.id)}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-zinc-950/60 hover:bg-zinc-800 border border-white/[0.05] text-zinc-300 hover:text-white transition text-[10px] font-semibold"
              title="Trocar CVV dinâmico"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400 mb-1" />
              <span>Novo CVV</span>
            </button>

            <button
              type="button"
              id={`btn-qrcode-${card.id}`}
              onClick={handleOpenQR}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-zinc-950/60 hover:bg-zinc-800 border border-white/[0.05] text-zinc-300 hover:text-white transition text-[10px] font-semibold"
            >
              <QrCode className="w-4 h-4 text-amber-400 mb-1" />
              <span>QR Token</span>
            </button>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full text-center text-zinc-100 shadow-2xl"
          >
            <div className="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-3 text-red-400">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg mb-1 text-white">QR Token Criptografado</h3>
            <p className="text-xs text-zinc-400 mb-4">{card.label} ({card.cardholderName})</p>

            <div className="bg-white p-4 rounded-2xl inline-block shadow-inner mb-4">
              <img src={qrCodeUrl} alt="QR Code Cartão" className="w-48 h-48 mx-auto" />
            </div>

            <p className="text-[11px] text-zinc-400 mb-5 leading-relaxed font-mono">
              Token compatível com terminais POS Contactless e Apple/Google Wallet.
            </p>

            <button
              type="button"
              id="btn-close-qr-modal"
              onClick={() => setQrModalOpen(false)}
              className="w-full py-2.5 px-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold transition"
            >
              Fechar
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};
