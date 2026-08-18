import React, { useState } from 'react';
import { UserProfile } from '../../types';
import { sendPasswordResetEmail, auth } from '../../lib/firebase';
import { 
  User, 
  Mail, 
  ShieldCheck, 
  LogOut, 
  KeyRound, 
  Check, 
  AlertCircle,
  CreditCard,
  Lock,
  Globe,
  Smartphone,
  Sparkles,
  HelpCircle,
  BadgeCheck,
  RefreshCw,
  Wallet
} from 'lucide-react';
import { EXCHANGE_RATE_USD_TO_MZN, CARD_CREATION_FEE_USD } from '../../lib/formatters';

interface ProfileViewProps {
  userProfile: UserProfile;
  onLogout: () => void;
  onResetData: () => void;
  onOpenKYC?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  onLogout,
  onResetData,
  onOpenKYC
}) => {
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const handlePasswordReset = async () => {
    try {
      setIsResettingPassword(true);
      setResetError(null);
      await sendPasswordResetEmail(auth, userProfile.email);
      setResetSent(true);
      setTimeout(() => setResetSent(false), 6000);
    } catch (err: any) {
      setResetError(err.message || 'Erro ao enviar e-mail de recuperação de senha.');
    } finally {
      setIsResettingPassword(false);
    }
  };

  return (
    <div id="profile-view" className="space-y-6 pb-24 max-w-4xl mx-auto px-4 sm:px-8 text-zinc-100 pt-2">
      {/* Profile Identity Card */}
      <div className="bg-zinc-900/60 border border-white/[0.08] rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Avatar with RedotPay Gradient */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600 to-[#ff334b] flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-red-600/30 shrink-0">
            {userProfile.displayName ? userProfile.displayName.charAt(0).toUpperCase() : 'U'}
          </div>

          <div className="text-center sm:text-left flex-1 space-y-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-xl font-black text-white tracking-tight">{userProfile.displayName || 'Titular da Conta'}</h1>
                  <BadgeCheck className="w-5 h-5 text-[#ff334b]" />
                </div>
                <p className="text-xs text-zinc-400 font-mono flex items-center justify-center sm:justify-start gap-1.5 mt-0.5">
                  <Mail className="w-3.5 h-3.5 text-zinc-500" />
                  {userProfile.email}
                </p>
              </div>

              {userProfile.kycStatus === 'verified' ? (
                <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 text-[11px] font-mono font-bold px-3 py-1 rounded-full border border-emerald-500/20 self-center sm:self-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  KYC Verificado • Nível 2
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onOpenKYC}
                  className="inline-flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-[#ff334b] text-[11px] font-mono font-bold px-3 py-1 rounded-full border border-red-500/30 transition self-center sm:self-start active:scale-95"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verificar KYC (Obrigatório)
                </button>
              )}
            </div>

            {/* Quick Financial Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 mt-4 border-t border-white/[0.06] text-xs">
              <div className="bg-zinc-950/80 p-3 rounded-xl border border-white/[0.06]">
                <span className="text-zinc-500 block text-[10px] font-mono uppercase tracking-wider font-semibold">Carteira USD</span>
                <span className="font-mono font-black text-zinc-200">ID: {userProfile.accountNumber}</span>
              </div>
              <div className="bg-zinc-950/80 p-3 rounded-xl border border-white/[0.06]">
                <span className="text-zinc-500 block text-[10px] font-mono uppercase tracking-wider font-semibold">Câmbio Oficial</span>
                <span className="font-mono font-black text-[#ff334b]">1 USD = {EXCHANGE_RATE_USD_TO_MZN} MT</span>
              </div>
              <div className="bg-zinc-950/80 p-3 rounded-xl border border-white/[0.06] col-span-2 sm:col-span-1">
                <span className="text-zinc-500 block text-[10px] font-mono uppercase tracking-wider font-semibold">Canal de Depósito</span>
                <span className="font-mono font-black text-emerald-400">M-Pesa 24/7 Ativo</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Virtual Card Specs & Security Protocol */}
      <div className="bg-zinc-900/60 border border-white/[0.08] rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#ff334b]" />
            <h2 className="text-xs font-black text-white uppercase tracking-widest">Protocolos de Segurança & Cartão</h2>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono">3D Secure 2.0</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-zinc-950/80 p-3.5 rounded-xl border border-white/[0.06] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400 font-medium">Bandeiras Habilitadas:</span>
              <span className="font-bold text-white uppercase">Visa & Mastercard</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
              Aceito internacionalmente para compras online, serviços de streaming e anúncios.
            </p>
          </div>

          <div className="bg-zinc-950/80 p-3.5 rounded-xl border border-white/[0.06] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400 font-medium">Proteção Anti-Fraude:</span>
              <span className="font-bold text-emerald-400 uppercase">3DS Ativo</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
              Autenticação dinâmica com rotação de código de segurança CVV sob demanda.
            </p>
          </div>

          <div className="bg-zinc-950/80 p-3.5 rounded-xl border border-white/[0.06] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400 font-medium">Emissão de Novos Cartões:</span>
              <span className="font-bold text-[#ff334b]">${CARD_CREATION_FEE_USD}.00 USD ({CARD_CREATION_FEE_USD * EXCHANGE_RATE_USD_TO_MZN} MT)</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
              Débito direto do saldo da carteira ao solicitar um novo cartão internacional.
            </p>
          </div>

          <div className="bg-zinc-950/80 p-3.5 rounded-xl border border-white/[0.06] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400 font-medium">Gateways Suportados:</span>
              <span className="font-bold text-white">M-Pesa (Vodacom)</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
              Recargas processadas instantaneamente através do canal direto M-Pesa.
            </p>
          </div>
        </div>

        {/* Security & Password Action */}
        <div className="pt-2">
          {resetSent ? (
            <div className="p-3.5 bg-emerald-950/30 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2 font-mono">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Link de redefinição de senha enviado para {userProfile.email}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={isResettingPassword}
              className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 rounded-xl text-xs font-bold border border-white/[0.08] transition flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              <KeyRound className="w-4 h-4 text-[#ff334b]" />
              {isResettingPassword ? 'Enviando...' : 'Alterar Senha da Conta por E-mail'}
            </button>
          )}
          {resetError && (
            <p className="text-[11px] text-rose-400 mt-2 flex items-center gap-1 font-mono">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {resetError}
            </p>
          )}
        </div>
      </div>

      {/* Support & Account Management */}
      <div className="bg-zinc-900/60 border border-white/[0.08] rounded-2xl p-5 space-y-4 shadow-xl">
        <h3 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">Conta & Sessão</h3>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (confirm('Deseja zerar os cartões e transações locais da sua conta para recomeçar com saldo $0.00?')) {
                onResetData();
              }
            }}
            className="w-full sm:flex-1 py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl text-xs font-bold border border-white/[0.08] transition flex items-center justify-center gap-2 active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5 text-zinc-400" />
            Reiniciar Carteira Local ($0.00)
          </button>

          <button
            type="button"
            id="btn-logout"
            onClick={onLogout}
            className="w-full sm:flex-1 py-2.5 px-4 bg-red-500/10 hover:bg-red-500/20 text-[#ff334b] border border-red-500/25 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 active:scale-95"
          >
            <LogOut className="w-3.5 h-3.5" />
            Encerrar Sessão (Sair)
          </button>
        </div>
      </div>
    </div>
  );
};
