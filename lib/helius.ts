import { TokenPurchase, SwapInfo } from './types';
import { fetchKOLWallets, getKOLLabel } from './kols';

const HELIUS_API_KEY = 'fba89db8-596f-4e23-9827-7a0189387cb9';
const HELIUS_RPC_URL = `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`;

// Common token mints to ignore (stablecoins, SOL)
const IGNORED_TOKENS = new Set([
  'So11111111111111111111111111111111111111112', // Wrapped SOL
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // USDT
]);

export async function getRecentTransactions(
  walletAddress: string,
  minutesAgo: number = 10
): Promise<any[]> {
  const cutoffTime = Math.floor(Date.now() / 1000) - minutesAgo * 60;

  try {
    // Get recent signatures
    const sigResponse = await fetch(HELIUS_RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 'get-signatures',
        method: 'getSignaturesForAddress',
        params: [walletAddress, { limit: 20 }],
      }),
    });

    const sigData = await sigResponse.json();
    const signatures = sigData.result || [];

    // Filter to recent transactions
    const recentSigs = signatures
      .filter((sig: any) => sig.blockTime && sig.blockTime >= cutoffTime)
      .map((sig: any) => sig.signature);

    if (recentSigs.length === 0) return [];

    // Parse transactions using Helius enhanced API
    const parseResponse = await fetch(
      `https://api.helius.xyz/v0/transactions?api-key=${HELIUS_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions: recentSigs }),
      }
    );

    const parsedTxs = await parseResponse.json();
    return parsedTxs || [];
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return [];
  }
}

export function extractSwaps(transactions: any[], walletAddress: string): SwapInfo[] {
  const swaps: SwapInfo[] = [];

  for (const tx of transactions) {
    if (tx.type !== 'SWAP' || tx.transactionError) continue;

    const swap = tx.events?.swap;
    if (!swap) continue;

    // Check if this wallet did the swap
    const isOurSwap = tx.feePayer === walletAddress ||
      swap.nativeInput?.userAccount === walletAddress ||
      swap.nativeOutput?.userAccount === walletAddress;

    if (!isOurSwap) continue;

    // Extract token output (what they bought)
    const tokenOutputs = swap.tokenOutputs || [];
    const tokenInputs = swap.tokenInputs || [];

    for (const output of tokenOutputs) {
      if (IGNORED_TOKENS.has(output.mint)) continue;

      swaps.push({
        signature: tx.signature,
        timestamp: tx.timestamp,
        tokenIn: tokenInputs[0]?.mint || 'SOL',
        tokenOut: output.mint,
        amountIn: tokenInputs[0]?.rawTokenAmount?.tokenAmount || 0,
        amountOut: output.rawTokenAmount?.tokenAmount || 0,
      });
    }
  }

  return swaps;
}

export async function getAllKOLPurchases(minutesAgo: number = 10): Promise<TokenPurchase[]> {
  const allPurchases: TokenPurchase[] = [];

  // Fetch KOL wallets from Kolscan API
  const kolWallets = await fetchKOLWallets();
  console.log(`Tracking ${kolWallets.length} KOL wallets`);

  // Fetch transactions for all KOL wallets in parallel (batch to avoid rate limits)
  const batchSize = 10;
  for (let i = 0; i < kolWallets.length; i += batchSize) {
    const batch = kolWallets.slice(i, i + batchSize);

    const txPromises = batch.map(async (kol) => {
      const transactions = await getRecentTransactions(kol.address, minutesAgo);
      const swaps = extractSwaps(transactions, kol.address);

      return swaps.map((swap) => ({
        kolAddress: kol.address,
        kolLabel: kol.label,
        tokenMint: swap.tokenOut,
        amountUsd: 0, // Will be enriched later with price data
        timestamp: swap.timestamp,
        signature: swap.signature,
      }));
    });

    const results = await Promise.all(txPromises);
    results.forEach((purchases) => allPurchases.push(...purchases));
  }

  return allPurchases;
}
