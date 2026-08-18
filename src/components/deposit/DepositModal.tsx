import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Smartphone, 
  ArrowRightLeft, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sparkles
} from 'lucide-react';
import { 
  EXCHANGE_RATE_USD_TO_MZN, 
  convertUsdToMzn, 
  convertMznToUsd, 
  formatUSD, 
  formatMZN,
  formatMozambiquePhone
} from '../../lib/formatters';
import { DepositMethod, DirectPaymentResponse } from '../../types';
import confetti from 'canvas-confetti';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
  onDepositSuccess: (amountUsd: number, amountMt: number, method: string, reference: string, phone: string) => void;
}

const PRESET_AMOUNTS = [
  { usd: 9, label: 'Emissão de 1 Cartão ($9 USD / 594 MT)' },
  { usd: 15, label: '$15 USD (990 MT)' },
  { usd: 25, label: '$25 USD (1.650 MT)' },
  { usd: 50, label: '$50 USD (3.300 MT)' },
  { usd: 100, label: '$100 USD (6.600 MT)' }
];

// Helper to generate strictly alphanumeric 11-character reference required by M-Pesa
function generatePaymentRef(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let ref = '';
  for (let i = 0; i < 11; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
}

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  onClose,
  currentBalance,
  onDepositSuccess
}) => {
  const [method, setMethod] = useState<DepositMethod>('MPESA');
  const [amountUsd, setAmountUsd] = useState<number>(9);
  const [amountMtInput, setAmountMtInput] = useState<string>('594');
  const [phone, setPhone] = useState<string>('');
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<DirectPaymentResponse | null>(null);

  if (!isOpen) return null;

  const handleSelectPreset = (usd: number) => {
    setIsCustom(false);
    setAmountUsd(usd);
    setAmountMtInput(String(Math.round(convertUsdToMzn(usd))));
    setError(null);
  };

  const handleUsdChange = (val: string) => {
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setAmountUsd(num);
      setAmountMtInput(String(Math.round(convertUsdToMzn(num))));
    } else {
      setAmountUsd(0);
      setAmountMtInput('0');
    }
  };

  const handleMtChange = (val: string) => {
    setAmountMtInput(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setAmountUsd(convertMznToUsd(num));
    } else {
      setAmountUsd(0);
    }
  };

  const handleExecutePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const mtAmount = parseFloat(amountMtInput);
    if (isNaN(mtAmount) || mtAmount < 66) {
      setError('O valor mínimo de recarga é de 1 USD (66 MT).');
      return;
    }

    let cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.startsWith('258') && cleanPhone.length === 12) {
      cleanPhone = cleanPhone.substring(3);
    }

    if (!cleanPhone || cleanPhone.length !== 9) {
      setError('Número de telefone inválido. Informe os 9 dígitos (ex: 84XXXXXXX ou 85XXXXXXX).');
      return;
    }

    if (method === 'MPESA' && !cleanPhone.startsWith('84') && !cleanPhone.startsWith('85') && !cleanPhone.startsWith('82') && !cleanPhone.startsWith('83')) {
      setError('Para pagamentos M-Pesa (Vodacom), o número deve iniciar com 84 ou 85.');
      return;
    }

    if (method === 'EMOLA' && !cleanPhone.startsWith('86') && !cleanPhone.startsWith('87')) {
      setError('Para pagamentos e-Mola (Movitel), o número deve iniciar com 86 ou 87.');
      return;
    }

    setIsLoading(true);

    try {
      const generatedRef = generatePaymentRef();

      const response = await fetch('/api/paymoz/direct', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: Math.round(mtAmount),
          amountUsd: Number(amountUsd.toFixed(2)),
          reference: generatedRef,
          method,
          customerPhone: `258${cleanPhone}`,
          description: 'Recarga CTIA'
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Erro ao processar pagamento com o gateway M-Pesa.');
      }

      setSuccessData(data);

      // Trigger state deposit
      onDepositSuccess(
        Number(amountUsd.toFixed(2)),
        Math.round(mtAmount),
        method,
        data.reference || generatedRef,
        formatMozambiquePhone(cleanPhone)
      );

      try {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch {}

    } catch (err: any) {
      setError(err.message || 'Falha na comunicação com o gateway M-Pesa.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setSuccessData(null);
    setError(null);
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
        {/* Close Button */}
        <button
          type="button"
          onClick={handleResetAndClose}
          className="absolute right-5 top-5 p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition border border-white/[0.06]"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Success View */}
        {successData ? (
          <div className="space-y-5 py-3 text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-lg font-black text-white uppercase tracking-tight">Transação M-Pesa Disparada!</h2>
              <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                Uma solicitação de débito via <strong className="text-zinc-200">M-Pesa (Vodacom)</strong> foi enviada ao seu telefone. Digite o PIN no seu aparelho para confirmar.
              </p>
            </div>

            <div className="bg-zinc-950 p-4 rounded-2xl border border-white/[0.06] text-left space-y-2.5 text-xs font-mono">
              <div className="flex justify-between border-b border-white/[0.04] pb-2">
                <span className="text-zinc-500">Crédito em Saldo (USD):</span>
                <span className="text-emerald-400 font-bold">{formatUSD(amountUsd)}</span>
              </div>
              <div className="flex justify-between border-b border-white/[0.04] pb-2">
                <span className="text-zinc-500">Valor em Meticais (MT):</span>
                <span className="text-white font-bold">{formatMZN(Number(amountMtInput))}</span>
              </div>
              <div className="flex justify-between border-b border-white/[0.04] pb-2">
                <span className="text-zinc-500">Câmbio Oficial:</span>
                <span className="text-[#ff334b]">1 USD = {EXCHANGE_RATE_USD_TO_MZN} MT</span>
              </div>
              <div className="flex justify-between border-b border-white/[0.04] pb-2">
                <span className="text-zinc-500">Telefone Destino:</span>
                <span className="text-zinc-300">{formatMozambiquePhone(phone)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Referência da Operação:</span>
                <span className="text-zinc-400 text-[11px]">{successData.reference}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetAndClose}
              className="w-full py-3 bg-gradient-to-r from-red-600 to-[#ff334b] text-white rounded-xl text-xs font-black uppercase tracking-wider transition shadow-lg shadow-red-600/30"
            >
              Concluir e Voltar à Conta
            </button>
          </div>
        ) : (
          <div>
            {/* Header */}
            <div className="flex items-center gap-3 pb-4 border-b border-white/[0.06]">
              <div className="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-[#ff334b] shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-white uppercase tracking-tight">Recarga Real em Dólar (USD)</h2>
                <p className="text-xs text-zinc-400">Gateway Direto Moçambique • M-Pesa (Vodacom)</p>
              </div>
            </div>

            {/* Exchange Rate Badge */}
            <div className="mt-4 p-3 bg-red-500/5 border border-red-500/20 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-[#ff334b]" />
                <span className="text-zinc-300 font-medium">Câmbio Oficial Garantido:</span>
              </div>
              <span className="font-mono font-bold text-[#ff334b]">1 USD = {EXCHANGE_RATE_USD_TO_MZN}.00 MT</span>
            </div>

            {error && (
              <div className="mt-3 p-3 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 text-xs flex items-start gap-2 font-mono">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleExecutePayment} className="mt-4 space-y-4">
              {/* Payment Method Selector */}
              <div>
                <label className="block font-semibold text-zinc-300 mb-1.5 font-mono uppercase text-[10px]">
                  Canal de Pagamento Móvel
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMethod('MPESA')}
                    className="py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 transition text-xs font-bold bg-red-500/10 border-red-500/30 text-[#ff334b] shadow-sm"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff334b]"></span>
                    M-Pesa (Vodacom)
                  </button>

                  <button
                    type="button"
                    disabled
                    title="e-Mola temporariamente indisponível no gateway"
                    className="py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-medium bg-zinc-950 border-white/[0.05] text-zinc-600 opacity-60 cursor-not-allowed"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-700"></span>
                    <span>e-Mola</span>
                    <span className="text-[9px] bg-zinc-900 text-zinc-500 px-1.5 py-0.5 rounded font-mono uppercase">Indisponível</span>
                  </button>
                </div>
              </div>

              {/* Phone Number Input */}
              <div>
                <label className="block font-semibold text-zinc-300 mb-1.5 font-mono uppercase text-[10px]">
                  Número de Celular M-Pesa (+258)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500 font-mono text-xs font-bold">
                    +258
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setError(null);
                    }}
                    placeholder="84 123 4567 ou 85..."
                    required
                    className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl pl-16 pr-3.5 py-2.5 text-sm font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-red-500/60"
                  />
                </div>
                <p className="text-[10px] text-zinc-500 mt-1 font-mono">
                  O prompt de autorização com PIN será enviado diretamente para esta linha Vodacom.
                </p>
              </div>

              {/* Amount Presets */}
              <div>
                <label className="block font-semibold text-zinc-300 mb-1.5 font-mono uppercase text-[10px]">
                  Escolha o Valor da Recarga
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PRESET_AMOUNTS.map((p) => {
                    const isSelected = !isCustom && amountUsd === p.usd;
                    return (
                      <button
                        key={p.usd}
                        type="button"
                        onClick={() => handleSelectPreset(p.usd)}
                        className={`p-2.5 rounded-xl border text-left transition ${
                          isSelected
                            ? 'bg-red-500/10 border-red-500/40 text-red-300 shadow-sm'
                            : 'bg-zinc-950 border-white/[0.06] text-zinc-400 hover:border-white/[0.12]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-black text-sm text-white">${p.usd}.00 USD</span>
                          <span className="text-[10px] font-mono text-[#ff334b] font-bold">{p.usd * 66} MT</span>
                        </div>
                        <span className="text-[10px] text-zinc-400 block mt-0.5">{p.label}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setIsCustom(true)}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      isCustom
                        ? 'bg-red-500/10 border-red-500/40 text-red-300 shadow-sm'
                        : 'bg-zinc-950 border-white/[0.06] text-zinc-400 hover:border-white/[0.12]'
                    }`}
                  >
                    <span className="font-mono font-black text-sm text-white">Outro Valor</span>
                    <span className="text-[10px] text-zinc-400 block mt-0.5">Personalizado em USD/MT</span>
                  </button>
                </div>
              </div>

              {/* Custom Amount Inputs */}
              {isCustom && (
                <div className="p-3.5 bg-zinc-950 rounded-2xl border border-white/[0.06] space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                        Valor em Dólar (USD $)
                      </label>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        value={amountUsd || ''}
                        onChange={(e) => handleUsdChange(e.target.value)}
                        className="w-full bg-zinc-900 border border-white/[0.08] rounded-xl px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none focus:border-red-500/60"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                        Valor em Meticais (MT)
                      </label>
                      <input
                        type="number"
                        step="66"
                        min="66"
                        value={amountMtInput}
                        onChange={(e) => handleMtChange(e.target.value)}
                        className="w-full bg-zinc-900 border border-white/[0.08] rounded-xl px-3 py-2 text-sm font-mono font-bold text-[#ff334b] focus:outline-none focus:border-red-500/60"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Summary Card */}
              <div className="p-3 bg-zinc-950/80 rounded-2xl border border-white/[0.06] space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-zinc-400">
                  <span>Débito na conta M-Pesa:</span>
                  <span className="text-white font-bold">{formatMZN(Number(amountMtInput) || 0)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Saldo a creditar na carteira:</span>
                  <span className="text-emerald-400 font-bold">+{formatUSD(amountUsd)}</span>
                </div>
                <div className="flex justify-between text-zinc-500 text-[11px] pt-1 border-t border-white/[0.04]">
                  <span>Saldo Atual: {formatUSD(currentBalance)}</span>
                  <span>Novo Saldo: {formatUSD(currentBalance + amountUsd)}</span>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  disabled={isLoading}
                  className="flex-1 py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs font-bold transition disabled:opacity-50 border border-white/[0.06]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-2.5 px-4 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-red-600/30 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Conectando M-Pesa...</span>
                    </>
                  ) : (
                    <>
                      <Smartphone className="w-4 h-4" />
                      <span>Pagar {formatMZN(Number(amountMtInput))}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  );
};
