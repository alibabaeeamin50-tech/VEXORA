import { useState } from "react";
import { 
  Wallet, 
  TrendingUp,
  TrendingDown,
  ArrowDownToLine,
  ArrowUpFromLine,
  Search,
  Eye,
  EyeOff,
  History,
  DollarSign
} from "lucide-react";
import type { WalletBalance, Transaction } from "../../../types/wallet";
import { formatDistanceToNow } from "date-fns";
import { faIR } from "date-fns/locale";

// Mock data - در پروژه واقعی از API دریافت می‌شود
const mockBalances: WalletBalance[] = [
  {
    asset: 'BTC',
    available: 0.15234,
    locked: 0.00123,
    total: 0.15357,
    usd_value: 6834.52,
  },
  {
    asset: 'ETH',
    available: 2.5634,
    locked: 0.1234,
    total: 2.6868,
    usd_value: 5234.12,
  },
  {
    asset: 'USDT',
    available: 1250.00,
    locked: 50.00,
    total: 1300.00,
    usd_value: 1300.00,
  },
  {
    asset: 'BNB',
    available: 5.234,
    locked: 0,
    total: 5.234,
    usd_value: 1823.45,
  },
];

const mockTransactions: Transaction[] = [
  {
    id: 'tx_001',
    user_id: 'user_1',
    type: 'deposit',
    asset: 'BTC',
    amount: 0.05,
    fee: 0.0001,
    status: 'completed',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    completed_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    description: 'واریز BTC',
  },
  {
    id: 'tx_002',
    user_id: 'user_1',
    type: 'trade_buy',
    asset: 'ETH',
    amount: 1.5,
    fee: 0.003,
    status: 'completed',
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    completed_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    description: 'خرید ETH',
  },
  {
    id: 'tx_003',
    user_id: 'user_1',
    type: 'withdrawal',
    asset: 'USDT',
    amount: 500,
    fee: 1,
    status: 'pending',
    created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    description: 'برداشت USDT',
  },
  {
    id: 'tx_004',
    user_id: 'user_1',
    type: 'trade_sell',
    asset: 'BNB',
    amount: 2,
    fee: 0.004,
    status: 'completed',
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    completed_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    description: 'فروش BNB',
  },
];

export default function WalletPage() {
  const [balances] = useState<WalletBalance[]>(mockBalances);
  const [transactions] = useState<Transaction[]>(mockTransactions);
  const [hideBalances, setHideBalances] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<'balances' | 'history'>('balances');

  const totalValue = balances.reduce((sum, balance) => sum + balance.usd_value, 0);

  const filteredBalances = balances.filter(balance =>
    balance.asset.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'deposit':
        return <ArrowDownToLine size={18} className="transaction-icon-deposit" />;
      case 'withdrawal':
        return <ArrowUpFromLine size={18} className="transaction-icon-withdrawal" />;
      case 'trade_buy':
        return <TrendingUp size={18} className="transaction-icon-buy" />;
      case 'trade_sell':
        return <TrendingDown size={18} className="transaction-icon-sell" />;
      case 'fee':
        return <DollarSign size={18} className="transaction-icon-fee" />;
    }
  };

  const getTransactionLabel = (type: Transaction['type']) => {
    switch (type) {
      case 'deposit': return 'واریز';
      case 'withdrawal': return 'برداشت';
      case 'trade_buy': return 'خرید';
      case 'trade_sell': return 'فروش';
      case 'fee': return 'کارمزد';
    }
  };

  const getStatusBadge = (status: Transaction['status']) => {
    switch (status) {
      case 'completed':
        return <span className="transaction-status status-completed">تکمیل شده</span>;
      case 'pending':
        return <span className="transaction-status status-pending">در انتظار</span>;
      case 'failed':
        return <span className="transaction-status status-failed">ناموفق</span>;
      case 'cancelled':
        return <span className="transaction-status status-cancelled">لغو شده</span>;
    }
  };

  return (
    <div className="page-container">
      <div className="page-heading">
        <div className="page-heading-copy">
          <span className="section-eyebrow">WALLET / ASSETS</span>
          <h1>کیف پول</h1>
        </div>
      </div>

      <div className="wallet-container">
        {/* Total Balance Card */}
        <div className="wallet-total-card">
          <div className="wallet-total-header">
            <div>
              <div className="wallet-total-label">مجموع دارایی‌ها</div>
              <div className="wallet-total-value">
                {hideBalances ? (
                  <span className="wallet-hidden">••••••</span>
                ) : (
                  <>
                    <span className="wallet-currency">$</span>
                    {totalValue.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </>
                )}
              </div>
            </div>
            <button
              className="icon-button"
              onClick={() => setHideBalances(!hideBalances)}
              aria-label={hideBalances ? 'نمایش موجودی' : 'مخفی کردن موجودی'}
            >
              {hideBalances ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <div className="wallet-actions">
            <button className="wallet-action-button deposit">
              <ArrowDownToLine size={20} />
              واریز
            </button>
            <button className="wallet-action-button withdrawal">
              <ArrowUpFromLine size={20} />
              برداشت
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="wallet-tabs">
          <button
            className={`wallet-tab ${selectedTab === 'balances' ? 'active' : ''}`}
            onClick={() => setSelectedTab('balances')}
          >
            <Wallet size={18} />
            موجودی‌ها
          </button>
          <button
            className={`wallet-tab ${selectedTab === 'history' ? 'active' : ''}`}
            onClick={() => setSelectedTab('history')}
          >
            <History size={18} />
            تاریخچه تراکنش‌ها
          </button>
        </div>

        {/* Balances Tab */}
        {selectedTab === 'balances' && (
          <div className="wallet-content">
            <div className="wallet-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="جستجوی دارایی..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="wallet-table">
              <div className="wallet-table-header">
                <div className="wallet-table-cell">دارایی</div>
                <div className="wallet-table-cell text-right">موجودی کل</div>
                <div className="wallet-table-cell text-right">در دسترس</div>
                <div className="wallet-table-cell text-right">قفل شده</div>
                <div className="wallet-table-cell text-right">ارزش (USD)</div>
              </div>

              <div className="wallet-table-body">
                {filteredBalances.map((balance) => (
                  <div key={balance.asset} className="wallet-table-row">
                    <div className="wallet-table-cell">
                      <div className="wallet-asset">
                        <div className="wallet-asset-icon">
                          {balance.asset.slice(0, 1)}
                        </div>
                        <div className="wallet-asset-info">
                          <div className="wallet-asset-symbol">{balance.asset}</div>
                          <div className="wallet-asset-name">
                            {balance.asset === 'BTC' && 'Bitcoin'}
                            {balance.asset === 'ETH' && 'Ethereum'}
                            {balance.asset === 'USDT' && 'Tether'}
                            {balance.asset === 'BNB' && 'Binance Coin'}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="wallet-table-cell text-right">
                      {hideBalances ? '••••••' : balance.total.toFixed(8)}
                    </div>
                    <div className="wallet-table-cell text-right">
                      {hideBalances ? '••••••' : balance.available.toFixed(8)}
                    </div>
                    <div className="wallet-table-cell text-right">
                      {hideBalances ? '••••••' : balance.locked.toFixed(8)}
                    </div>
                    <div className="wallet-table-cell text-right">
                      {hideBalances ? '••••••' : `$${balance.usd_value.toLocaleString()}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {filteredBalances.length === 0 && (
              <div className="wallet-empty">
                <Wallet size={48} strokeWidth={1} />
                <p>دارایی یافت نشد</p>
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {selectedTab === 'history' && (
          <div className="wallet-content">
            <div className="wallet-transactions">
              {transactions.length === 0 ? (
                <div className="wallet-empty">
                  <History size={48} strokeWidth={1} />
                  <p>تراکنشی وجود ندارد</p>
                </div>
              ) : (
                transactions.map((transaction) => (
                  <div key={transaction.id} className="transaction-item">
                    <div className="transaction-icon-wrapper">
                      {getTransactionIcon(transaction.type)}
                    </div>

                    <div className="transaction-content">
                      <div className="transaction-header">
                        <span className="transaction-title">
                          {getTransactionLabel(transaction.type)} {transaction.asset}
                        </span>
                        {getStatusBadge(transaction.status)}
                      </div>
                      <div className="transaction-description">
                        {transaction.description}
                      </div>
                      <div className="transaction-time">
                        {formatDistanceToNow(new Date(transaction.created_at), {
                          addSuffix: true,
                          locale: faIR,
                        })}
                      </div>
                    </div>

                    <div className="transaction-amount">
                      <div className={`transaction-value ${
                        transaction.type === 'deposit' || transaction.type === 'trade_buy' 
                          ? 'positive' 
                          : 'negative'
                      }`}>
                        {transaction.type === 'deposit' || transaction.type === 'trade_buy' ? '+' : '-'}
                        {transaction.amount.toLocaleString()} {transaction.asset}
                      </div>
                      <div className="transaction-fee">
                        کارمزد: {transaction.fee} {transaction.asset}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}