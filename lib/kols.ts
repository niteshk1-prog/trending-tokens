import { KOLWallet } from './types';

const KOLSCAN_API_URL = 'https://api.ai16x402.com/api';

// Cache for KOL wallets
let cachedKOLs: KOLWallet[] = [];
let lastFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Fallback KOL wallets if API fails
const FALLBACK_KOLS: KOLWallet[] = [
  { address: '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1', label: 'Raydium Authority' },
  { address: 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4', label: 'Jupiter Exchange' },
];

export async function fetchKOLWallets(): Promise<KOLWallet[]> {
  const now = Date.now();

  // Return cached data if still valid
  if (cachedKOLs.length > 0 && now - lastFetchTime < CACHE_DURATION) {
    return cachedKOLs;
  }

  try {
    // Fetch top traders from Kolscan API
    const response = await fetch(`${KOLSCAN_API_URL}/traders?limit=50`, {
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const data = await response.json();

    // Parse the response - adjust based on actual API structure
    const traders = data.traders || data.data || data || [];

    cachedKOLs = traders.map((trader: any) => ({
      address: trader.wallet_address || trader.address || trader.wallet,
      label: trader.trader_name || trader.name || trader.label || shortenAddress(trader.wallet_address || trader.address || ''),
    })).filter((kol: KOLWallet) => kol.address);

    lastFetchTime = now;

    if (cachedKOLs.length === 0) {
      return FALLBACK_KOLS;
    }

    return cachedKOLs;
  } catch (error) {
    console.error('Error fetching KOL wallets from Kolscan:', error);
    return cachedKOLs.length > 0 ? cachedKOLs : FALLBACK_KOLS;
  }
}

export async function fetchKOLTrades(limit: number = 100): Promise<any[]> {
  try {
    const response = await fetch(`${KOLSCAN_API_URL}/trades?limit=${limit}`, {
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const data = await response.json();
    return data.trades || data.data || data || [];
  } catch (error) {
    console.error('Error fetching KOL trades:', error);
    return [];
  }
}

export async function fetchHotTokens(timeframe: string = '1h', limit: number = 20): Promise<any[]> {
  try {
    const response = await fetch(`${KOLSCAN_API_URL}/hot-tokens?timeframe=${timeframe}&limit=${limit}`, {
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const data = await response.json();
    return data.tokens || data.data || data || [];
  } catch (error) {
    console.error('Error fetching hot tokens:', error);
    return [];
  }
}

export function getKOLLabel(address: string): string {
  const kol = cachedKOLs.find(k => k.address === address);
  return kol?.label || shortenAddress(address);
}

export function shortenAddress(address: string): string {
  if (!address) return 'Unknown';
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

// For backward compatibility
export const KOL_WALLETS = FALLBACK_KOLS;
