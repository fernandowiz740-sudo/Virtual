import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { KYCData, UserProfile } from '../../types';
import { 
  ShieldCheck, 
  X, 
  CheckCircle2, 
  Upload, 
  Camera, 
  User, 
  FileText, 
  Lock, 
  Sparkles, 
  AlertCircle, 
  ArrowRight, 
  ArrowLeft,
  ScanFace,
  BadgeCheck,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface KYCModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onCompleteKYC: (kycData: KYCData) => void;
}

export const KYCModal: React.FC<KYCModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onCompleteKYC
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form states
  const [fullName, setFullName] = useState(userProfile.displayName || '');
  const [documentType, setDocumentType] = useState<'id_card' | 'passport' | 'driving_license'>('id_card');
  const [documentNumber, setDocumentNumber] = useState('');
  const [nationality, setNationality] = useState('Moçambique');
  const [birthDate, setBirthDate] = useState('1998-05-14');
  const [phone, setPhone] = useState(userProfile.phoneNumber || '841234567');
  const [address, setAddress] = useState('Maputo, Moçambique');

  // Document photo upload mocks
  const [docFrontUploaded, setDocFrontUploaded] = useState(true);
  const [docBackUploaded, setDocBackUploaded] = useState(true);

  // Liveness check state
  const [isScanningFace, setIsScanningFace] = useState(false);
  const [faceScanned, setFaceScanned] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleStartFaceScan = () => {
    setIsScanningFace(true);
    setError(null);
    setTimeout(() => {
      setIsScanningFace(false);
      setFaceScanned(true);
    }, 2800);
  };

  const handleSubmit = () => {
    if (!fullName.trim() || !documentNumber.trim()) {
      setError('Por favor preencha todos os campos obrigatórios do documento.');
      return;
    }
    if (!faceScanned) {
      setError('Por favor conclua a verificação facial biométrica.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    setTimeout(() => {
      const kycData: KYCData = {
        fullName: fullName.trim(),
        documentType,
        documentNumber: documentNumber.trim(),
        nationality,
        birthDate,
        phone,
        address,
        submittedAt: new Date().toISOString(),
        verifiedAt: new Date().toISOString()
      };

      onCompleteKYC(kycData);
      setIsSubmitting(false);
      setStep(4);

      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch {}
    }, 1500);
  };

  return (
    <div id="kyc-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-[#0e1017] border border-white/[0.08] w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-zinc-950/80 border-b border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-[#ff334b]">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white uppercase tracking-wider">Verificação de Identidade (KYC)</h2>
              <p className="text-[10px] text-zinc-400 font-mono">Nível 2 • Obrigatório para emissão de cartões</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-900 border border-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Tracker */}
        {step < 4 && (
          <div className="px-6 pt-4 pb-2 bg-zinc-950/40 border-b border-white/[0.04]">
            <div className="flex items-center justify-between text-[11px] font-mono mb-2">
              <span className={step >= 1 ? 'text-[#ff334b] font-bold' : 'text-zinc-500'}>1. Dados Pessoais</span>
              <span className={step >= 2 ? 'text-[#ff334b] font-bold' : 'text-zinc-500'}>2. Documento</span>
              <span className={step >= 3 ? 'text-[#ff334b] font-bold' : 'text-zinc-500'}>3. Biometria Facial</span>
            </div>
            <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
              <motion.div
                className="bg-gradient-to-r from-red-600 to-[#ff334b] h-full"
                animate={{ width: step === 1 ? '33%' : step === 2 ? '66%' : '100%' }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        )}

        {/* Step Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {error && (
            <div className="p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: Dados Pessoais */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold text-white uppercase tracking-wider block">Informações do Titular</span>
                <p className="text-[11px] text-zinc-400">Insira seus dados reais exatamente como constam em seu documento oficial.</p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">Nome Completo</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex: Nélio Bernardo da Silva"
                    className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500/60 font-sans"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">Data de Nascimento</label>
                    <input
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-red-500/60 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">Nacionalidade</label>
                    <select
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-red-500/60 text-xs"
                    >
                      <option value="Moçambique">🇲🇿 Moçambique</option>
                      <option value="Angola">🇦🇴 Angola</option>
                      <option value="Portugal">🇵🇹 Portugal</option>
                      <option value="Brasil">🇧🇷 Brasil</option>
                      <option value="África do Sul">🇿🇦 África do Sul</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">Telefone de Contato (M-Pesa)</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-white/[0.08] bg-zinc-900 text-zinc-400 text-xs font-mono font-bold">
                      +258
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="84 123 4567"
                      className="w-full bg-zinc-950 border border-white/[0.08] rounded-r-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500/60 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">Cidade / Endereço</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Ex: Av. 24 de Julho, Maputo"
                    className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500/60 font-sans"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!fullName.trim()) {
                    setError('Informe o seu nome completo.');
                    return;
                  }
                  setError(null);
                  setStep(2);
                }}
                className="w-full py-3 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-red-600/25 transition active:scale-98 mt-2"
              >
                <span>Avançar para Documento</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 2: Documento */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold text-white uppercase tracking-wider block">Documento de Identidade</span>
                <p className="text-[11px] text-zinc-400">Selecione o documento oficial e insira o número de identificação.</p>
              </div>

              {/* Document Type Selector */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'id_card', label: 'BI (Nacional)', sub: 'Bilhete de Identidade' },
                  { id: 'passport', label: 'Passaporte', sub: 'Internacional' },
                  { id: 'driving_license', label: 'Carta Condução', sub: 'INATRO' }
                ].map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setDocumentType(doc.id as any)}
                    className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                      documentType === doc.id
                        ? 'bg-red-500/10 border-red-500/40 text-white shadow-md'
                        : 'bg-zinc-950/60 border-white/[0.06] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span className="text-xs font-bold">{doc.label}</span>
                    <span className="text-[9px] text-zinc-500 font-mono mt-1">{doc.sub}</span>
                  </button>
                ))}
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">
                  Número do Documento ({documentType === 'id_card' ? 'BI' : documentType === 'passport' ? 'Passaporte' : 'Carta'})
                </label>
                <input
                  type="text"
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value.toUpperCase())}
                  placeholder={documentType === 'id_card' ? '110100234567M' : '10AB12345'}
                  className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-red-500/60 text-xs uppercase"
                />
              </div>

              {/* Document Visual Upload Mock */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-zinc-950/80 border border-dashed border-emerald-500/30 rounded-xl p-3 text-center space-y-1">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-white block">Frente do Documento</span>
                  <span className="text-[9px] text-emerald-400 font-mono">Digitalização OK</span>
                </div>

                <div className="bg-zinc-950/80 border border-dashed border-emerald-500/30 rounded-xl p-3 text-center space-y-1">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-white block">Verso do Documento</span>
                  <span className="text-[9px] text-emerald-400 font-mono">Digitalização OK</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Voltar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!documentNumber.trim()) {
                      setError('Informe o número do seu documento de identidade.');
                      return;
                    }
                    setError(null);
                    setStep(3);
                  }}
                  className="flex-1 py-3 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-red-600/25 transition active:scale-98"
                >
                  <span>Avançar para Biometria</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Reconhecimento Facial */}
          {step === 3 && (
            <div className="space-y-4 text-center">
              <div>
                <span className="text-xs font-bold text-white uppercase tracking-wider block">Verificação Facial Biométrica</span>
                <p className="text-[11px] text-zinc-400">Posicione seu rosto para validação do algoritmo anti-fraude 3D Liveness.</p>
              </div>

              {/* Facial Scanner Area */}
              <div className="relative w-44 h-44 mx-auto rounded-3xl bg-zinc-950 border-2 border-white/[0.08] flex items-center justify-center overflow-hidden shadow-2xl">
                {isScanningFace ? (
                  <>
                    <div className="absolute inset-0 bg-red-500/10 animate-pulse" />
                    <motion.div
                      className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#ff334b] to-transparent shadow-lg shadow-red-500"
                      animate={{ top: ['0%', '100%', '0%'] }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <ScanFace className="w-20 h-20 text-[#ff334b] animate-pulse" />
                    <div className="absolute bottom-2 text-[9px] font-mono font-bold text-white bg-zinc-900/90 px-2 py-0.5 rounded border border-white/[0.1]">
                      Mapeando Face...
                    </div>
                  </>
                ) : faceScanned ? (
                  <div className="space-y-1">
                    <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                      <BadgeCheck className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400 block mt-2">Face Reconhecida</span>
                    <span className="text-[10px] text-zinc-500 font-mono">Correspondência: 99.8%</span>
                  </div>
                ) : (
                  <div className="space-y-2 p-3">
                    <ScanFace className="w-16 h-16 text-zinc-600 mx-auto" />
                    <span className="text-[11px] text-zinc-400 font-sans block">Pronto para escanear</span>
                  </div>
                )}
              </div>

              {!faceScanned ? (
                <button
                  type="button"
                  onClick={handleStartFaceScan}
                  disabled={isScanningFace}
                  className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-black uppercase tracking-wider border border-white/[0.1] transition flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
                >
                  <Camera className="w-4 h-4 text-[#ff334b]" />
                  {isScanningFace ? 'Escaneando Biometria Facial...' : 'Iniciar Reconhecimento Facial'}
                </button>
              ) : (
                <div className="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs flex items-center justify-center gap-2 font-mono">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Biometria e Documento Validados com Sucesso!</span>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Voltar
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!faceScanned || isSubmitting}
                  className="flex-1 py-3 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-red-600/25 transition active:scale-98 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Aprovando Certificado...</span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Concluir e Emitir KYC</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Success Screen */}
          {step === 4 && (
            <div className="space-y-5 text-center py-4">
              <div className="w-20 h-20 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
                <BadgeCheck className="w-12 h-12" />
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-black text-white uppercase tracking-tight">Identidade Aprovada • Nível 2</h3>
                <p className="text-xs text-zinc-400 font-sans max-w-sm mx-auto">
                  Sua conta foi totalmente verificada. Agora você pode solicitar e emitir cartões virtuais internacionais instantaneamente.
                </p>
              </div>

              <div className="bg-zinc-950/80 p-4 rounded-2xl border border-white/[0.08] text-xs font-mono text-left space-y-2">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Titular Verificado:</span>
                  <span className="text-white font-bold">{fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Documento ({documentType.toUpperCase()}):</span>
                  <span className="text-zinc-200">{documentNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Emissão de Cartões:</span>
                  <span className="text-emerald-400 font-bold">100% Desbloqueada</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 bg-gradient-to-r from-red-600 to-[#ff334b] text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-red-600/30 transition active:scale-95"
              >
                Acessar Plataforma Desbloqueada
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
