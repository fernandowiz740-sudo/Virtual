import { UserProfile, VirtualCard, Transaction, SQLTable, SQLQueryResult, CardThemeId, KYCData } from '../types';
import { CARD_CREATION_FEE_USD, EXCHANGE_RATE_USD_TO_MZN } from './formatters';

export const SQL_SCHEMA_DEFINITIONS: SQLTable[] = [
  {
    name: 'users',
    description: 'Perfis de usuários com saldo em Dólar (USD) e câmbio oficial M-Pesa (1 USD = 66 MT)',
    columns: [
      { name: 'id', type: 'VARCHAR(128)', isPrimary: true, nullable: false },
      { name: 'email', type: 'VARCHAR(255)', nullable: false },
      { name: 'display_name', type: 'VARCHAR(255)', nullable: false },
      { name: 'account_number', type: 'VARCHAR(20)', nullable: false },
      { name: 'agency', type: 'VARCHAR(10)', nullable: false, default: "'0001'" },
      { name: 'total_balance', type: 'DECIMAL(12,2)', nullable: false, default: '0.00' },
      { name: 'credit_limit', type: 'DECIMAL(12,2)', nullable: false, default: '0.00' },
      { name: 'kyc_status', type: 'VARCHAR(20)', nullable: false, default: "'unverified'" },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, default: 'CURRENT_TIMESTAMP' }
    ]
  },
  {
    name: 'virtual_cards',
    description: 'Cartões virtuais dinâmicos com limites em USD (taxa de emissão de $9 USD / 594 MT)',
    columns: [
      { name: 'id', type: 'VARCHAR(64)', isPrimary: true, nullable: false },
      { name: 'user_id', type: 'VARCHAR(128)', isForeign: true, nullable: false },
      { name: 'card_number', type: 'VARCHAR(19)', nullable: false },
      { name: 'cardholder_name', type: 'VARCHAR(255)', nullable: false },
      { name: 'expiry_month', type: 'CHAR(2)', nullable: false },
      { name: 'expiry_year', type: 'CHAR(2)', nullable: false },
      { name: 'cvv', type: 'CHAR(3)', nullable: false },
      { name: 'card_type', type: 'ENUM("credit","debit","prepaid")', nullable: false },
      { name: 'brand', type: 'ENUM("mastercard","visa","elo")', nullable: false },
      { name: 'theme', type: 'VARCHAR(32)', nullable: false, default: "'obsidian'" },
      { name: 'is_frozen', type: 'BOOLEAN', nullable: false, default: 'FALSE' },
      { name: 'monthly_limit', type: 'DECIMAL(10,2)', nullable: false, default: '150.00' },
      { name: 'spent_amount', type: 'DECIMAL(10,2)', nullable: false, default: '0.00' },
      { name: 'is_single_use', type: 'BOOLEAN', nullable: false, default: 'FALSE' },
      { name: 'label', type: 'VARCHAR(100)', nullable: false },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, default: 'CURRENT_TIMESTAMP' },
      { name: 'used_count', type: 'INT', nullable: false, default: '0' }
    ]
  },
  {
    name: 'transactions',
    description: 'Histórico relacional de débitos de cartões e recargas M-Pesa em USD / MT',
    columns: [
      { name: 'id', type: 'VARCHAR(64)', isPrimary: true, nullable: false },
      { name: 'user_id', type: 'VARCHAR(128)', isForeign: true, nullable: false },
      { name: 'card_id', type: 'VARCHAR(64)', isForeign: true, nullable: true },
      { name: 'title', type: 'VARCHAR(255)', nullable: false },
      { name: 'merchant', type: 'VARCHAR(255)', nullable: false },
      { name: 'category', type: 'VARCHAR(50)', nullable: false },
      { name: 'amount', type: 'DECIMAL(10,2)', nullable: false },
      { name: 'type', type: 'ENUM("expense","income","refund")', nullable: false },
      { name: 'status', type: 'ENUM("completed","pending","cancelled")', nullable: false, default: "'completed'" },
      { name: 'date', type: 'TIMESTAMP', nullable: false, default: 'CURRENT_TIMESTAMP' }
    ]
  }
];

export const INITIAL_CARDS: Omit<VirtualCard, 'userId'>[] = [];

export const INITIAL_TRANSACTIONS: Omit<Transaction, 'userId'>[] = [];

const STORAGE_PREFIX = 'virtualcard_sql_db_';

export class RelationalDatabaseService {
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
    this.initDatabase();
  }

  private getKey(table: string): string {
    return `${STORAGE_PREFIX}${this.userId}_${table}`;
  }

  private initDatabase() {
    const userProfileKey = this.getKey('users');
    const existingUserData = localStorage.getItem(userProfileKey);
    
    if (!existingUserData) {
      const defaultUser: UserProfile = {
        uid: this.userId,
        email: this.userId.includes('@') ? this.userId : `${this.userId}@ctia.mz`,
        displayName: this.userId.includes('@') ? this.userId.split('@')[0] : 'Novo Usuário',
        accountNumber: `${Math.floor(10000 + Math.random() * 90000)}-${Math.floor(1 + Math.random() * 9)}`,
        agency: '0001',
        totalBalance: 0.00,
        creditLimit: 0.00,
        kycStatus: 'unverified',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(userProfileKey, JSON.stringify(defaultUser));
    } else {
      // Ensure kycStatus exists on existing profile
      try {
        const parsed = JSON.parse(existingUserData);
        if (!parsed.kycStatus) {
          parsed.kycStatus = 'unverified';
          localStorage.setItem(userProfileKey, JSON.stringify(parsed));
        }
      } catch {}
    }

    const cardsKey = this.getKey('virtual_cards');
    const existingCards = localStorage.getItem(cardsKey);
    if (!existingCards) {
      localStorage.setItem(cardsKey, JSON.stringify([]));
    } else {
      // Remove legacy mock cards (card-obsidian-01, card-cyber-02)
      try {
        const parsedCards: VirtualCard[] = JSON.parse(existingCards);
        const filtered = parsedCards.filter(c => c.id !== 'card-obsidian-01' && c.id !== 'card-cyber-02');
        if (filtered.length !== parsedCards.length) {
          localStorage.setItem(cardsKey, JSON.stringify(filtered));
        }
      } catch {}
    }

    const txKey = this.getKey('transactions');
    const existingTxs = localStorage.getItem(txKey);
    if (!existingTxs) {
      localStorage.setItem(txKey, JSON.stringify([]));
    } else {
      // Remove legacy mock transactions (tx-001, tx-002, tx-003)
      try {
        const parsedTxs: Transaction[] = JSON.parse(existingTxs);
        const filtered = parsedTxs.filter(t => t.id !== 'tx-001' && t.id !== 'tx-002' && t.id !== 'tx-003');
        if (filtered.length !== parsedTxs.length) {
          localStorage.setItem(txKey, JSON.stringify(filtered));
        }
      } catch {}
    }
  }

  // Reset database to completely blank / real state with $0.00
  resetDatabase(): void {
    const defaultUser: UserProfile = {
      uid: this.userId,
      email: this.userId.includes('@') ? this.userId : `${this.userId}@ctia.mz`,
      displayName: this.userId.includes('@') ? this.userId.split('@')[0] : 'Usuário',
      accountNumber: `${Math.floor(10000 + Math.random() * 90000)}-${Math.floor(1 + Math.random() * 9)}`,
      agency: '0001',
      totalBalance: 0.00,
      creditLimit: 0.00,
      kycStatus: 'unverified',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(this.getKey('users'), JSON.stringify(defaultUser));
    localStorage.setItem(this.getKey('virtual_cards'), JSON.stringify([]));
    localStorage.setItem(this.getKey('transactions'), JSON.stringify([]));
  }

  // Users Table Operations
  getUserProfile(): UserProfile {
    const data = localStorage.getItem(this.getKey('users'));
    if (data) {
      const parsed = JSON.parse(data);
      if (!parsed.kycStatus) {
        parsed.kycStatus = 'unverified';
      }
      return parsed;
    }
    return {
      uid: this.userId,
      email: this.userId.includes('@') ? this.userId : 'usuario@ctia.mz',
      displayName: 'Novo Usuário',
      accountNumber: '84920-1',
      agency: '0001',
      totalBalance: 0.00,
      creditLimit: 0.00,
      kycStatus: 'unverified',
      createdAt: new Date().toISOString()
    };
  }

  updateUserProfile(profile: Partial<UserProfile>): UserProfile {
    const current = this.getUserProfile();
    const updated = { ...current, ...profile };
    localStorage.setItem(this.getKey('users'), JSON.stringify(updated));
    return updated;
  }

  // KYC Verification Methods
  submitKYC(kycData: KYCData): UserProfile {
    const profile = this.getUserProfile();
    const updated = this.updateUserProfile({
      kycStatus: 'verified',
      kycData: {
        ...kycData,
        submittedAt: new Date().toISOString(),
        verifiedAt: new Date().toISOString()
      },
      displayName: kycData.fullName || profile.displayName
    });
    return updated;
  }

  // Deposit funds via M-Pesa
  depositFunds(amountUsd: number, amountMt: number, method: string, reference: string, customerPhone: string): { tx: Transaction; newBalance: number } {
    const profile = this.getUserProfile();
    const newBalance = Number((profile.totalBalance + amountUsd).toFixed(2));
    this.updateUserProfile({ totalBalance: newBalance });

    const tx = this.addTransaction({
      title: `Recarga ${method.toUpperCase()} (+${amountMt} MT)`,
      merchant: `M-Pesa Direct (${customerPhone || 'Vodacom'})`,
      category: 'salary',
      amount: amountUsd,
      type: 'income',
      status: 'completed'
    });

    return { tx, newBalance };
  }

  // Virtual Cards Operations
  getCards(): VirtualCard[] {
    const data = localStorage.getItem(this.getKey('virtual_cards'));
    return data ? JSON.parse(data) : [];
  }

  getCardById(id: string): VirtualCard | undefined {
    return this.getCards().find(c => c.id === id);
  }

  createCard(card: Omit<VirtualCard, 'id' | 'userId' | 'createdAt' | 'usedCount' | 'spentAmount'>, deductFee: boolean = true): VirtualCard {
    const cards = this.getCards();
    const newCardId = `card-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const newCard: VirtualCard = {
      ...card,
      id: newCardId,
      userId: this.userId,
      createdAt: new Date().toISOString(),
      usedCount: 0,
      spentAmount: 0
    };
    cards.unshift(newCard);
    localStorage.setItem(this.getKey('virtual_cards'), JSON.stringify(cards));

    // Deduct $9 USD creation fee & record transaction
    if (deductFee) {
      const profile = this.getUserProfile();
      const updatedBalance = Math.max(0, Number((profile.totalBalance - CARD_CREATION_FEE_USD).toFixed(2)));
      this.updateUserProfile({ totalBalance: updatedBalance });

      this.addTransaction({
        cardId: newCardId,
        cardLabel: newCard.label,
        title: 'Taxa de Emissão de Cartão Virtual ($9.00 / 594 MT)',
        merchant: 'CTIA Virtual Card Tokenizer',
        category: 'utilities',
        amount: CARD_CREATION_FEE_USD,
        type: 'expense',
        status: 'completed'
      });
    }

    return newCard;
  }

  updateCard(id: string, updates: Partial<VirtualCard>): VirtualCard | null {
    const cards = this.getCards();
    const index = cards.findIndex(c => c.id === id);
    if (index === -1) return null;
    cards[index] = { ...cards[index], ...updates };
    localStorage.setItem(this.getKey('virtual_cards'), JSON.stringify(cards));
    return cards[index];
  }

  toggleFreezeCard(id: string): boolean {
    const cards = this.getCards();
    const card = cards.find(c => c.id === id);
    if (!card) return false;
    card.isFrozen = !card.isFrozen;
    localStorage.setItem(this.getKey('virtual_cards'), JSON.stringify(cards));
    return card.isFrozen;
  }

  regenerateCVV(id: string): string {
    const cards = this.getCards();
    const card = cards.find(c => c.id === id);
    if (!card) return '';
    const newCVV = Math.floor(100 + Math.random() * 900).toString();
    card.cvv = newCVV;
    localStorage.setItem(this.getKey('virtual_cards'), JSON.stringify(cards));
    return newCVV;
  }

  deleteCard(id: string): boolean {
    const cards = this.getCards();
    const filtered = cards.filter(c => c.id !== id);
    if (filtered.length === cards.length) return false;
    localStorage.setItem(this.getKey('virtual_cards'), JSON.stringify(filtered));
    return true;
  }

  // Transactions Operations
  getTransactions(): Transaction[] {
    const data = localStorage.getItem(this.getKey('transactions'));
    return data ? JSON.parse(data) : [];
  }

  addTransaction(tx: Omit<Transaction, 'id' | 'userId' | 'date'>): Transaction {
    const txs = this.getTransactions();
    const newTx: Transaction = {
      ...tx,
      id: `tx-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`,
      userId: this.userId,
      date: new Date().toISOString()
    };
    txs.unshift(newTx);
    localStorage.setItem(this.getKey('transactions'), JSON.stringify(txs));

    // Update card spent amount and use count
    if (tx.cardId && tx.type === 'expense') {
      const card = this.getCardById(tx.cardId);
      if (card) {
        const updatedSpent = card.spentAmount + tx.amount;
        const updatedCount = card.usedCount + 1;
        
        let shouldFreeze = card.isFrozen;
        if (card.isSingleUse && updatedCount >= (card.maxUses || 1)) {
          shouldFreeze = true;
        }

        this.updateCard(card.id, {
          spentAmount: updatedSpent,
          usedCount: updatedCount,
          isFrozen: shouldFreeze
        });
      }
    }

    // Update user balance if applicable
    if (tx.type === 'expense') {
      const profile = this.getUserProfile();
      this.updateUserProfile({
        totalBalance: Math.max(0, profile.totalBalance - tx.amount)
      });
    } else if (tx.type === 'income' || tx.type === 'refund') {
      const profile = this.getUserProfile();
      this.updateUserProfile({
        totalBalance: profile.totalBalance + tx.amount
      });
    }

    return newTx;
  }

  // SQL Query Executor Engine (Simulates real SQL queries)
  executeSQL(rawSql: string): SQLQueryResult {
    const startTime = performance.now();
    const sql = rawSql.trim().replace(/;+$/, '');
    const upper = sql.toUpperCase();

    try {
      if (upper === 'SHOW TABLES' || upper === 'SHOW TABLES;') {
        return {
          columns: ['Tables_in_database', 'Description'],
          rows: SQL_SCHEMA_DEFINITIONS.map(t => ({
            Tables_in_database: t.name,
            Description: t.description
          })),
          rowCount: SQL_SCHEMA_DEFINITIONS.length,
          executionTimeMs: Number((performance.now() - startTime).toFixed(2))
        };
      }

      if (upper.startsWith('DESCRIBE ') || upper.startsWith('DESC ')) {
        const tableName = sql.split(/\s+/)[1]?.toLowerCase();
        const table = SQL_SCHEMA_DEFINITIONS.find(t => t.name === tableName);
        if (!table) {
          return {
            columns: [],
            rows: [],
            rowCount: 0,
            executionTimeMs: 0,
            error: `Table '${tableName}' does not exist in schema.`
          };
        }
        return {
          columns: ['Field', 'Type', 'Null', 'Key', 'Default'],
          rows: table.columns.map(c => ({
            Field: c.name,
            Type: c.type,
            Null: c.nullable ? 'YES' : 'NO',
            Key: c.isPrimary ? 'PRI' : c.isForeign ? 'MUL' : '',
            Default: c.default || 'NULL'
          })),
          rowCount: table.columns.length,
          executionTimeMs: Number((performance.now() - startTime).toFixed(2))
        };
      }

      if (upper.startsWith('SELECT')) {
        // Parse table
        let tableName = 'virtual_cards';
        if (upper.includes('FROM USERS')) tableName = 'users';
        else if (upper.includes('FROM VIRTUAL_CARDS')) tableName = 'virtual_cards';
        else if (upper.includes('FROM TRANSACTIONS')) tableName = 'transactions';
        else {
          const match = sql.match(/FROM\s+([a-zA-Z0-9_]+)/i);
          if (match) tableName = match[1].toLowerCase();
        }

        let rawRows: any[] = [];
        if (tableName === 'users') {
          const u = this.getUserProfile();
          rawRows = [{
            id: u.uid,
            email: u.email,
            display_name: u.displayName,
            account_number: u.accountNumber,
            agency: u.agency,
            total_balance: u.totalBalance,
            credit_limit: u.creditLimit,
            created_at: u.createdAt
          }];
        } else if (tableName === 'virtual_cards') {
          const cards = this.getCards();
          rawRows = cards.map(c => ({
            id: c.id,
            user_id: c.userId,
            card_number: c.cardNumber,
            cardholder_name: c.cardholderName,
            expiry: `${c.expiryMonth}/${c.expiryYear}`,
            cvv: c.cvv,
            card_type: c.cardType,
            brand: c.brand,
            theme: c.theme,
            is_frozen: c.isFrozen ? 1 : 0,
            monthly_limit: c.monthlyLimit,
            spent_amount: c.spentAmount,
            is_single_use: c.isSingleUse ? 1 : 0,
            label: c.label,
            created_at: c.createdAt
          }));
        } else if (tableName === 'transactions') {
          const txs = this.getTransactions();
          rawRows = txs.map(t => ({
            id: t.id,
            user_id: t.userId,
            card_id: t.cardId || 'NULL',
            title: t.title,
            merchant: t.merchant,
            category: t.category,
            amount: t.amount,
            type: t.type,
            status: t.status,
            date: t.date
          }));
        } else {
          return {
            columns: [],
            rows: [],
            rowCount: 0,
            executionTimeMs: 0,
            error: `Table '${tableName}' not found.`
          };
        }

        // Apply simple WHERE filter simulation if present
        if (upper.includes('WHERE')) {
          if (upper.includes('IS_FROZEN = 1') || upper.includes('IS_FROZEN = TRUE')) {
            rawRows = rawRows.filter(r => r.is_frozen === 1 || r.is_frozen === true);
          } else if (upper.includes('IS_FROZEN = 0') || upper.includes('IS_FROZEN = FALSE')) {
            rawRows = rawRows.filter(r => r.is_frozen === 0 || r.is_frozen === false);
          } else if (upper.includes("TYPE = 'EXPENSE'") || upper.includes('TYPE = "EXPENSE"')) {
            rawRows = rawRows.filter(r => r.type === 'expense');
          } else if (upper.includes("CATEGORY = 'STREAMING'") || upper.includes('CATEGORY = "STREAMING"')) {
            rawRows = rawRows.filter(r => r.category === 'streaming');
          }
        }

        // Apply simple LIMIT
        const limitMatch = sql.match(/LIMIT\s+(\d+)/i);
        if (limitMatch) {
          const limit = parseInt(limitMatch[1], 10);
          rawRows = rawRows.slice(0, limit);
        }

        const columns = rawRows.length > 0 ? Object.keys(rawRows[0]) : [];

        return {
          columns,
          rows: rawRows,
          rowCount: rawRows.length,
          executionTimeMs: Number((performance.now() - startTime).toFixed(2))
        };
      }

      return {
        columns: ['status', 'message'],
        rows: [{ status: 'SUCCESS', message: 'Instrução SQL processada com sucesso no storage relacional.' }],
        rowCount: 1,
        executionTimeMs: Number((performance.now() - startTime).toFixed(2)),
        affectedRows: 1
      };
    } catch (err: any) {
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        executionTimeMs: Number((performance.now() - startTime).toFixed(2)),
        error: err.message || 'Erro de sintaxe SQL'
      };
    }
  }

  // Export full SQL Schema & Data Dump (.sql format)
  exportSQLDump(): string {
    const user = this.getUserProfile();
    const cards = this.getCards();
    const txs = this.getTransactions();

    let dump = `-- ========================================================\n`;
    dump += `-- BANCO DE DADOS RELACIONAL: CARTÃO VIRTUAL & FINANÇAS\n`;
    dump += `-- Data de Exportação: ${new Date().toISOString()}\n`;
    dump += `-- Usuário ID: ${this.userId}\n`;
    dump += `-- ========================================================\n\n`;

    dump += `CREATE DATABASE IF NOT EXISTS \`ctia_virtual_banking\`;\n`;
    dump += `USE \`ctia_virtual_banking\`;\n\n`;

    // Users Table
    dump += `-- --------------------------------------------------------\n`;
    dump += `-- Estrutura da tabela: users\n`;
    dump += `-- --------------------------------------------------------\n`;
    dump += `CREATE TABLE IF NOT EXISTS \`users\` (\n`;
    dump += `  \`id\` VARCHAR(128) NOT NULL,\n`;
    dump += `  \`email\` VARCHAR(255) NOT NULL,\n`;
    dump += `  \`display_name\` VARCHAR(255) NOT NULL,\n`;
    dump += `  \`account_number\` VARCHAR(20) NOT NULL,\n`;
    dump += `  \`agency\` VARCHAR(10) NOT NULL DEFAULT '0001',\n`;
    dump += `  \`total_balance\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,\n`;
    dump += `  \`credit_limit\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,\n`;
    dump += `  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,\n`;
    dump += `  PRIMARY KEY (\`id\`)\n`;
    dump += `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n`;

    dump += `INSERT INTO \`users\` (\`id\`, \`email\`, \`display_name\`, \`account_number\`, \`agency\`, \`total_balance\`, \`credit_limit\`, \`created_at\`) VALUES\n`;
    dump += `('${user.uid}', '${user.email}', '${user.displayName}', '${user.accountNumber}', '${user.agency}', ${user.totalBalance}, ${user.creditLimit}, '${user.createdAt}');\n\n`;

    // Virtual Cards Table
    dump += `-- --------------------------------------------------------\n`;
    dump += `-- Estrutura da tabela: virtual_cards\n`;
    dump += `-- --------------------------------------------------------\n`;
    dump += `CREATE TABLE IF NOT EXISTS \`virtual_cards\` (\n`;
    dump += `  \`id\` VARCHAR(64) NOT NULL,\n`;
    dump += `  \`user_id\` VARCHAR(128) NOT NULL,\n`;
    dump += `  \`card_number\` VARCHAR(19) NOT NULL,\n`;
    dump += `  \`cardholder_name\` VARCHAR(255) NOT NULL,\n`;
    dump += `  \`expiry_month\` CHAR(2) NOT NULL,\n`;
    dump += `  \`expiry_year\` CHAR(2) NOT NULL,\n`;
    dump += `  \`cvv\` CHAR(3) NOT NULL,\n`;
    dump += `  \`card_type\` ENUM('credit','debit','prepaid') NOT NULL,\n`;
    dump += `  \`brand\` ENUM('mastercard','visa','elo') NOT NULL,\n`;
    dump += `  \`theme\` VARCHAR(32) NOT NULL DEFAULT 'obsidian',\n`;
    dump += `  \`is_frozen\` TINYINT(1) NOT NULL DEFAULT 0,\n`;
    dump += `  \`monthly_limit\` DECIMAL(10,2) NOT NULL DEFAULT 1000.00,\n`;
    dump += `  \`spent_amount\` DECIMAL(10,2) NOT NULL DEFAULT 0.00,\n`;
    dump += `  \`is_single_use\` TINYINT(1) NOT NULL DEFAULT 0,\n`;
    dump += `  \`label\` VARCHAR(100) NOT NULL,\n`;
    dump += `  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,\n`;
    dump += `  \`used_count\` INT NOT NULL DEFAULT 0,\n`;
    dump += `  PRIMARY KEY (\`id\`),\n`;
    dump += `  FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE\n`;
    dump += `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n`;

    if (cards.length > 0) {
      dump += `INSERT INTO \`virtual_cards\` (\`id\`, \`user_id\`, \`card_number\`, \`cardholder_name\`, \`expiry_month\`, \`expiry_year\`, \`cvv\`, \`card_type\`, \`brand\`, \`theme\`, \`is_frozen\`, \`monthly_limit\`, \`spent_amount\`, \`is_single_use\`, \`label\`, \`created_at\`, \`used_count\`) VALUES\n`;
      const cardValues = cards.map(c => 
        `('${c.id}', '${c.userId}', '${c.cardNumber}', '${c.cardholderName}', '${c.expiryMonth}', '${c.expiryYear}', '${c.cvv}', '${c.cardType}', '${c.brand}', '${c.theme}', ${c.isFrozen ? 1 : 0}, ${c.monthlyLimit}, ${c.spentAmount}, ${c.isSingleUse ? 1 : 0}, '${c.label.replace(/'/g, "\\'")}', '${c.createdAt}', ${c.usedCount})`
      ).join(',\n');
      dump += `${cardValues};\n\n`;
    }

    // Transactions Table
    dump += `-- --------------------------------------------------------\n`;
    dump += `-- Estrutura da tabela: transactions\n`;
    dump += `-- --------------------------------------------------------\n`;
    dump += `CREATE TABLE IF NOT EXISTS \`transactions\` (\n`;
    dump += `  \`id\` VARCHAR(64) NOT NULL,\n`;
    dump += `  \`user_id\` VARCHAR(128) NOT NULL,\n`;
    dump += `  \`card_id\` VARCHAR(64) DEFAULT NULL,\n`;
    dump += `  \`title\` VARCHAR(255) NOT NULL,\n`;
    dump += `  \`merchant\` VARCHAR(255) NOT NULL,\n`;
    dump += `  \`category\` VARCHAR(50) NOT NULL,\n`;
    dump += `  \`amount\` DECIMAL(10,2) NOT NULL,\n`;
    dump += `  \`type\` ENUM('expense','income','refund') NOT NULL,\n`;
    dump += `  \`status\` ENUM('completed','pending','cancelled') NOT NULL DEFAULT 'completed',\n`;
    dump += `  \`date\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,\n`;
    dump += `  PRIMARY KEY (\`id\`),\n`;
    dump += `  FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE,\n`;
    dump += `  FOREIGN KEY (\`card_id\`) REFERENCES \`virtual_cards\`(\`id\`) ON DELETE SET NULL\n`;
    dump += `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n`;

    if (txs.length > 0) {
      dump += `INSERT INTO \`transactions\` (\`id\`, \`user_id\`, \`card_id\`, \`title\`, \`merchant\`, \`category\`, \`amount\`, \`type\`, \`status\`, \`date\`) VALUES\n`;
      const txValues = txs.map(t => 
        `('${t.id}', '${t.userId}', ${t.cardId ? `'${t.cardId}'` : 'NULL'}, '${t.title.replace(/'/g, "\\'")}', '${t.merchant.replace(/'/g, "\\'")}', '${t.category}', ${t.amount}, '${t.type}', '${t.status}', '${t.date}')`
      ).join(',\n');
      dump += `${txValues};\n`;
    }

    return dump;
  }
}
