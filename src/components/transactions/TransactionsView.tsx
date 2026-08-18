import React, { useState } from 'react';
import { Transaction, VirtualCard } from '../../types';
import { 
  formatUSD, 
  formatMZN, 
  convertUsdToMzn, 
  formatDateBR, 
  EXCHANGE_RATE_USD_TO_MZN 
} from '../../lib/formatters';
import { 
  Search, 
  Download, 
  Tv, 
  Utensils, 
  Car, 
  Plane, 
  ShoppingBag, 
  ShoppingCart, 
  CheckCircle2, 
  Smartphone,
  ReceiptText
} from 'lucide-react';

interface TransactionsViewProps {
  transactions: Transaction[];
  cards: VirtualCard[];
  onOpenDeposit?: () => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  cards,
  onOpenDeposit
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCardFilter, setSelectedCardFilter] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filtered = transactions.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.merchant.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCard = selectedCardFilter === 'all' || t.cardId === selectedCardFilter;
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    return matchesSearch && matchesCard && matchesCategory;
  });

  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'streaming': return <Tv className="w-4 h-4 text-purple-400" />;
      case 'food': return <Utensils className="w-4 h-4 text-amber-400" />;
      case 'transport': return <Car className="w-4 h-4 text-blue-400" />;
      case 'travel': return <Plane className="w-4 h-4 text-emerald-400" />;
      case 'shopping': return <ShoppingBag className="w-4 h-4 text-rose-400" />;
      default: return <ShoppingCart className="w-4 h-4 text-zinc-400" />;
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Data', 'Estabelecimento', 'Titulo', 'Categoria', 'Valor (USD)', 'Valor (MT)', 'Tipo', 'Cartao'];
    const rows = filtered.map(t => [
      t.id,
      t.date,
      `"${t.merchant.replace(/"/g, '""')}"`,
      `"${t.title.replace(/"/g, '""')}"`,
      t.category,
      t.amount.toFixed(2),
      (t.amount * EXCHANGE_RATE_USD_TO_MZN).toFixed(2),
      t.type,
      `"${t.cardLabel || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `extrato_transacoes_usd_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="transactions-view" className="space-y-6 pb-24 max-w-5xl mx-auto px-4 sm:px-8 pt-2">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-zinc-950 via-[#12141c] to-zinc-950 border border-white/[0.08] p-5 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-[#ff334b]">
              <ReceiptText className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-black text-white uppercase tracking-tight">Extrato de Transações</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-1.5">
            Histórico real de transações em Dólar (USD) e recargas via M-Pesa (1 USD = {EXCHANGE_RATE_USD_TO_MZN} MT)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenDeposit && (
            <button
              type="button"
              onClick={onOpenDeposit}
              className="flex items-center gap-1.5 bg-gradient-to-r from-red-600 to-[#ff334b] hover:from-red-500 hover:to-red-600 text-white px-3.5 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-red-600/30 transition active:scale-95"
            >
              <Smartphone className="w-3.5 h-3.5" />
              Recarregar M-Pesa
            </button>
          )}

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-white/[0.08] transition active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-zinc-900/60 border border-white/[0.08] rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por estabelecimento ou título..."
              className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500/60"
            />
          </div>

          {/* Card Filter */}
          <div className="w-full sm:w-48">
            <select
              value={selectedCardFilter}
              onChange={(e) => setSelectedCardFilter(e.target.value)}
              className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-red-500/60"
            >
              <option value="all">Todos os Cartões</option>
              {cards.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div className="w-full sm:w-44">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-zinc-950 border border-white/[0.08] rounded-xl px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-red-500/60"
            >
              <option value="all">Todas as Categorias</option>
              <option value="streaming">Cloud & SaaS</option>
              <option value="shopping">Compras</option>
              <option value="food">Alimentação</option>
              <option value="transport">Transporte</option>
              <option value="travel">Viagens</option>
              <option value="utilities">Emissão de Cartão</option>
            </select>
          </div>
        </div>

        {/* Filter summary */}
        <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-white/[0.05]">
          <span>{filtered.length} transações encontradas</span>
          <span>
            Total: <strong className="text-white font-mono">{formatUSD(totalExpense)}</strong>{' '}
            <span className="text-zinc-500 font-normal">({formatMZN(convertUsdToMzn(totalExpense))})</span>
          </span>
        </div>
      </div>

      {/* Transactions List Table */}
      <div className="bg-zinc-900/60 border border-white/[0.08] rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-zinc-950/60 text-[10px] uppercase text-zinc-500 font-mono tracking-wider">
              <tr>
                <th className="px-6 py-3.5 font-bold">Transação / Merchant</th>
                <th className="px-6 py-3.5 font-bold">Data & Hora</th>
                <th className="px-6 py-3.5 font-bold">Origem / Cartão</th>
                <th className="px-6 py-3.5 font-bold text-right">Valor (USD / MT)</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-white/[0.04]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-zinc-500 font-mono">
                    Nenhuma transação encontrada.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition">
                    <td className="px-6 py-3.5 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-white/[0.06] flex items-center justify-center text-zinc-300 shrink-0">
                        {tx.type === 'income' ? <Smartphone className="w-4 h-4 text-emerald-400" /> : getCategoryIcon(tx.category)}
                      </div>
                      <div>
                        <div className="font-bold text-zinc-100">{tx.title}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">{tx.merchant}</div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-zinc-400 font-mono text-[11px] whitespace-nowrap">
                      {formatDateBR(tx.date)}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-300 bg-zinc-800 px-2 py-0.5 rounded border border-white/[0.05]">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        {tx.cardLabel || 'Depósito M-Pesa'}
                      </span>
                    </td>
                    <td className={`px-6 py-3.5 text-right font-mono font-bold whitespace-nowrap ${
                      tx.type === 'income' ? 'text-emerald-400' : 'text-zinc-100'
                    }`}>
                      <div>
                        <span className="text-sm">{tx.type === 'income' ? '+' : '-'} {formatUSD(tx.amount)}</span>
                        <span className="block text-[10px] text-zinc-500 font-normal">
                          ({formatMZN(convertUsdToMzn(tx.amount))})
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
