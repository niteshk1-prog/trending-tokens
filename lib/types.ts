export interface KOLWallet {
  address: string;
  label: string;
}

export interface TokenPurchase {
  kolAddress: string;
  kolLabel: string;
  tokenMint: string;
  amountUsd: number;
  timestamp: number;
  signature: string;
}

export interface TokenInfo {
  mint: string;
  symbol: string;
  name: string;
  logoUrl: string | null;
  price: number;
  priceChange24h: number;
  marketCap: number;
  volume24h: number;
}

export interface TrendingToken {
  tokenInfo: TokenInfo;
  purchases: TokenPurchase[];
  kolCount: number;
  totalBuyUsd: number;
  chartData: ChartPoint[];
}

export interface ChartPoint {
  timestamp: number;
  price: number;
}

export interface SwapInfo {
  signature: string;
  timestamp: number;
  tokenIn: string;
  tokenOut: string;
  amountIn: number;
  amountOut: number;
}
