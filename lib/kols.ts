import { KOLWallet } from './types';

// Default KOL wallets to track
// These are known active Solana traders/influencers
export const KOL_WALLETS: KOLWallet[] = [
  {
    address: '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1',
    label: 'Raydium Authority',
  },
  {
    address: 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
    label: 'Jupiter Exchange',
  },
  {
    address: '9WzDXwBbmPdCBoccS2pNM4sKYFmFfkVJ4a2UjRkFgNTN',
    label: 'Whale Trader 1',
  },
  {
    address: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
    label: 'Smart Money 1',
  },
  {
    address: '2AQdpHJ2JpcEgPiATUXjQxA8QmafFegfQwSLWSprPicm',
    label: 'DeFi Power User',
  },
];

export function getKOLLabel(address: string): string {
  const kol = KOL_WALLETS.find(k => k.address === address);
  return kol?.label || shortenAddress(address);
}

export function shortenAddress(address: string): string {
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}
