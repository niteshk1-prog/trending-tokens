import { TokenInfo, ChartPoint } from './types';

const BIRDEYE_API_URL = 'https://public-api.birdeye.so';

export async function getTokenInfo(mintAddress: string): Promise<TokenInfo | null> {
  try {
    const response = await fetch(
      `${BIRDEYE_API_URL}/defi/token_overview?address=${mintAddress}`,
      {
        headers: {
          'X-Chain': 'solana',
        },
      }
    );

    if (!response.ok) return null;

    const data = await response.json();
    const token = data.data;

    if (!token) return null;

    return {
      mint: mintAddress,
      symbol: token.symbol || 'UNKNOWN',
      name: token.name || 'Unknown Token',
      logoUrl: token.logoURI || null,
      price: token.price || 0,
      priceChange24h: token.priceChange24hPercent || 0,
      marketCap: token.mc || 0,
      volume24h: token.v24hUSD || 0,
    };
  } catch (error) {
    console.error('Error fetching token info:', error);
    return null;
  }
}

export async function getTokenChart(
  mintAddress: string,
  timeframe: '1H' | '4H' | '1D' = '1H'
): Promise<ChartPoint[]> {
  try {
    const now = Math.floor(Date.now() / 1000);
    const timeframeSecs = timeframe === '1H' ? 3600 : timeframe === '4H' ? 14400 : 86400;
    const from = now - timeframeSecs;

    const response = await fetch(
      `${BIRDEYE_API_URL}/defi/history_price?address=${mintAddress}&address_type=token&type=1m&time_from=${from}&time_to=${now}`,
      {
        headers: {
          'X-Chain': 'solana',
        },
      }
    );

    if (!response.ok) return [];

    const data = await response.json();
    const items = data.data?.items || [];

    return items.map((item: any) => ({
      timestamp: item.unixTime,
      price: item.value,
    }));
  } catch (error) {
    console.error('Error fetching chart data:', error);
    return [];
  }
}

export async function getMultipleTokenInfo(
  mintAddresses: string[]
): Promise<Map<string, TokenInfo>> {
  const tokenInfoMap = new Map<string, TokenInfo>();

  // Fetch token info in parallel (limit concurrency)
  const batchSize = 5;
  for (let i = 0; i < mintAddresses.length; i += batchSize) {
    const batch = mintAddresses.slice(i, i + batchSize);
    const results = await Promise.all(batch.map(getTokenInfo));

    results.forEach((info, idx) => {
      if (info) {
        tokenInfoMap.set(batch[idx], info);
      }
    });
  }

  return tokenInfoMap;
}
