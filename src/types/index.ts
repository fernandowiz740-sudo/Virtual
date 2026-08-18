export type KYCStatus = 'unverified' | 'pending' | 'verified';

export interface KYCData {
  fullName: string;
  documentType: 'id_card' | 'passport' | 'driving_license';
  documentNumber: string;
  nationality: string;
  birthDate: string;
  phone: string;
  address: string;
  submittedAt?: string;
  verifiedAt?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phoneNumber?: string;
  createdAt: string;
  accountNumber: string;
  agency: string;
  totalBalance: number;
  creditLimit: number;
  kycStatus: KYCStatus;
  kycData?: KYCData;
}

export type CardBrand = 'mastercard' | 'visa' | 'elo';
export type CardType = 'credit' | 'debit' | 'prepaid';

export type CardThemeId = 
  | 'redotpay-crimson'
  | 'black-metal'
  | 'obsidian' 
  | 'gold-titanium' 
  | 'cyber-neon' 
  | 'royal-violet' 
  | 'emerald-vault' 
  | 'sunset-rose' 
  | 'frost-silver';

export interface CardTheme {
  id: CardThemeId;
  name: string;
  gradient: string;
  accent: string;
  textClass: string;
  chipColor: string;
  pattern: string;
}

export interface VirtualCard {
  id: string;
  userId: string;
  cardNumber: string;
  cardholderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  cardType: CardType;
  brand: CardBrand;
  theme: CardThemeId;
  isFrozen: boolean;
  monthlyLimit: number;
  spentAmount: number;
  isSingleUse: boolean;
  label: string;
  createdAt: string;
  usedCount: number;
  maxUses?: number;
}

export type TransactionCategory = 
  | 'streaming'
  | 'food'
  | 'shopping'
  | 'transport'
  | 'travel'
  | 'utilities'
  | 'entertainment'
  | 'health'
  | 'salary'
  | 'other';

export interface Transaction {
  id: string;
  userId: string;
  cardId?: string;
  cardLabel?: string;
  title: string;
  category: TransactionCategory;
  amount: number;
  type: 'expense' | 'income' | 'refund';
  date: string;
  merchant: string;
  status: 'completed' | 'pending' | 'cancelled';
  icon?: string;
}

export interface SQLTable {
  name: string;
  description: string;
  columns: {
    name: string;
    type: string;
    isPrimary?: boolean;
    isForeign?: boolean;
    nullable?: boolean;
    default?: string;
  }[];
}

export interface SQLQueryResult {
  columns: string[];
  rows: Record<string, any>[];
  rowCount: number;
  executionTimeMs: number;
  error?: string;
  affectedRows?: number;
}

export type DepositMethod = 'MPESA' | 'EMOLA';

export interface DirectPaymentRequest {
  amountMt: number;
  amountUsd: number;
  reference: string;
  method: DepositMethod;
  customerPhone: string;
  description?: string;
  callbackUrl?: string;
}

export interface DirectPaymentResponse {
  success: boolean;
  status?: string;
  message?: string;
  reference?: string;
  amountMt?: number;
  amountUsd?: number | string;
  customerPhone?: string;
  error?: string;
  gatewayData?: any;
}

// Backward compatibility alias
export type PaymozDirectPaymentRequest = DirectPaymentRequest;
export type PaymozPaymentResponse = DirectPaymentResponse;

export type ActiveTab = 'dashboard' | 'cards' | 'transactions' | 'assets' | 'profile';
