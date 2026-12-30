export type TransactionType = 
  | 'deposit'
  | 'withdrawal'
  | 'trade_buy'
  | 'trade_sell'
  | 'fee';

export type TransactionStatus = 
  | 'pending'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  asset: string;
  amount: number;
  fee: number;
  status: TransactionStatus;
  created_at: string;
  completed_at?: string;
  reference?: string;
  description?: string;
}

export interface WalletBalance {
  asset: string;
  available: number;
  locked: number;
  total: number;
  usd_value: number;
}

export interface Wallet {
  user_id: string;
  balances: WalletBalance[];
  total_usd_value: number;
  updated_at: string;
}
