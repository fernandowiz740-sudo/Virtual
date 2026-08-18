import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, signOut, auth, FirebaseUser } from './lib/firebase';
import { RelationalDatabaseService } from './lib/database';
import { UserProfile, VirtualCard, Transaction, ActiveTab, KYCData } from './types';
import { AuthView } from './components/auth/AuthView';
import { Navbar } from './components/layout/Navbar';
import { BottomNavbar } from './components/layout/BottomNavbar';
import { DashboardView } from './components/dashboard/DashboardView';
import { VirtualCardsView } from './components/cards/VirtualCardsView';
import { TransactionsView } from './components/transactions/TransactionsView';
import { AssetsView } from './components/assets/AssetsView';
import { ProfileView } from './components/profile/ProfileView';
import { NewCardModal } from './components/cards/NewCardModal';
import { DepositModal } from './components/deposit/DepositModal';
import { KYCModal } from './components/kyc/KYCModal';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | { uid: string; email: string; displayName: string } | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Modals state
  const [isNewCardModalOpen, setIsNewCardModalOpen] = useState(false);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [isKYCModalOpen, setIsKYCModalOpen] = useState(false);

  // Database service instance mapped to current user
  const dbService = useMemo(() => {
    const userId = currentUser ? currentUser.uid : 'guest-user-ctia';
    return new RelationalDatabaseService(userId);
  }, [currentUser]);

  // Reactive DB states
  const [userProfile, setUserProfile] = useState<UserProfile>(() => dbService.getUserProfile());
  const [cards, setCards] = useState<VirtualCard[]>(() => dbService.getCards());
  const [transactions, setTransactions] = useState<Transaction[]>(() => dbService.getTransactions());

  // Subscribe to Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  // Sync DB states when user changes
  useEffect(() => {
    if (currentUser) {
      const profile = dbService.getUserProfile();
      // Ensure displayName / email from Firebase are reflected
      if (currentUser.displayName && profile.displayName !== currentUser.displayName) {
        dbService.updateUserProfile({ displayName: currentUser.displayName, email: currentUser.email || profile.email });
      }
      refreshState();
    }
  }, [currentUser, dbService]);

  const refreshState = () => {
    setUserProfile(dbService.getUserProfile());
    setCards(dbService.getCards());
    setTransactions(dbService.getTransactions());
  };

  // Card Operations
  const handleCreateCard = (cardData: Omit<VirtualCard, 'id' | 'userId' | 'createdAt' | 'usedCount' | 'spentAmount'>) => {
    dbService.createCard(cardData);
    refreshState();
  };

  const handleToggleFreeze = (id: string) => {
    dbService.toggleFreezeCard(id);
    refreshState();
  };

  const handleRegenerateCVV = (id: string) => {
    dbService.regenerateCVV(id);
    refreshState();
  };

  const handleDeleteCard = (id: string) => {
    dbService.deleteCard(id);
    refreshState();
  };

  const handleUpdateLimit = (id: string, newLimit: number) => {
    dbService.updateCard(id, { monthlyLimit: newLimit });
    refreshState();
  };

  // KYC Completion Handler
  const handleCompleteKYC = (kycData: KYCData) => {
    dbService.submitKYC(kycData);
    refreshState();
  };

  // Deposit Success Handler
  const handleDepositSuccess = (depositData: { amountUsd: number; amountMt: number; method: string; reference: string; customerPhone: string }) => {
    dbService.depositFunds(
      depositData.amountUsd,
      depositData.amountMt,
      depositData.method,
      depositData.reference,
      depositData.customerPhone
    );
    refreshState();
    try {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {}
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch {}
    setCurrentUser(null);
    setActiveTab('dashboard');
  };

  const handleResetData = () => {
    dbService.resetDatabase();
    refreshState();
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-[#090a0f] flex flex-col items-center justify-center text-zinc-300 font-sans">
        <Loader2 className="w-8 h-8 text-[#ff334b] animate-spin mb-3" />
        <span className="text-[11px] font-mono tracking-widest uppercase text-zinc-500">
          INICIALIZANDO CONEXÃO SEGURA...
        </span>
      </div>
    );
  }

  // Not logged in -> Show Firebase Login & Register
  if (!currentUser) {
    return <AuthView />;
  }

  return (
    <div className="min-h-screen bg-[#090a0f] text-zinc-200 flex flex-col selection:bg-red-600 selection:text-white font-sans">
      {/* Top Navbar */}
      <Navbar
        userProfile={userProfile}
        activeTab={activeTab}
        onNavigate={setActiveTab}
        onLogout={handleLogout}
      />

      {/* Main Tab Content */}
      <main className="flex-1 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === 'dashboard' && (
              <DashboardView
                userProfile={userProfile}
                cards={cards}
                transactions={transactions}
                onNavigate={setActiveTab}
                onOpenCreateCard={() => setIsNewCardModalOpen(true)}
                onOpenDeposit={() => setIsDepositModalOpen(true)}
                onOpenKYC={() => setIsKYCModalOpen(true)}
              />
            )}

            {activeTab === 'cards' && (
              <VirtualCardsView
                cards={cards}
                userName={userProfile.displayName}
                currentBalance={userProfile.totalBalance}
                kycStatus={userProfile.kycStatus}
                onOpenKYC={() => setIsKYCModalOpen(true)}
                onOpenDeposit={() => setIsDepositModalOpen(true)}
                onToggleFreeze={handleToggleFreeze}
                onRegenerateCVV={handleRegenerateCVV}
                onDeleteCard={handleDeleteCard}
                onUpdateLimit={handleUpdateLimit}
                onCreateCard={handleCreateCard}
              />
            )}

            {activeTab === 'assets' && (
              <AssetsView
                userProfile={userProfile}
                cards={cards}
                onOpenDeposit={() => setIsDepositModalOpen(true)}
                onOpenCreateCard={() => setIsNewCardModalOpen(true)}
                onNavigateToCards={() => setActiveTab('cards')}
              />
            )}

            {activeTab === 'transactions' && (
              <TransactionsView
                transactions={transactions}
                cards={cards}
                onOpenDeposit={() => setIsDepositModalOpen(true)}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                userProfile={userProfile}
                onLogout={handleLogout}
                onResetData={handleResetData}
                onOpenKYC={() => setIsKYCModalOpen(true)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navbar */}
      <BottomNavbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        cardsCount={cards.length}
      />

      {/* Global Action Modals */}
      <NewCardModal
        isOpen={isNewCardModalOpen}
        onClose={() => setIsNewCardModalOpen(false)}
        userName={userProfile.displayName}
        currentBalance={userProfile.totalBalance}
        kycStatus={userProfile.kycStatus}
        onOpenKYC={() => {
          setIsNewCardModalOpen(false);
          setIsKYCModalOpen(true);
        }}
        onOpenDeposit={() => {
          setIsNewCardModalOpen(false);
          setIsDepositModalOpen(true);
        }}
        onCreateCard={(cardData) => {
          handleCreateCard(cardData);
          setActiveTab('cards');
        }}
      />

      <DepositModal
        isOpen={isDepositModalOpen}
        onClose={() => setIsDepositModalOpen(false)}
        currentBalance={userProfile.totalBalance}
        onDepositSuccess={(amountUsd, amountMt, method, reference, phone) => {
          handleDepositSuccess({
            amountUsd,
            amountMt,
            method,
            reference,
            customerPhone: phone
          });
        }}
      />

      <KYCModal
        isOpen={isKYCModalOpen}
        onClose={() => setIsKYCModalOpen(false)}
        userProfile={userProfile}
        onCompleteKYC={handleCompleteKYC}
      />
    </div>
  );
}
