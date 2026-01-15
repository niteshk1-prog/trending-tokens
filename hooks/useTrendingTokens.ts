'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { TrendingToken, TokenPurchase } from '@/lib/types';
import { getAllKOLPurchases } from '@/lib/helius';
import { getMultipleTokenInfo, getTokenChart } from '@/lib/birdeye';

const POLL_INTERVAL = 30000; // 30 seconds
const LOOKBACK_MINUTES = 10;

export function useTrendingTokens() {
  const [trendingTokens, setTrendingTokens] = useState<TrendingToken[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(POLL_INTERVAL / 1000);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchTrendingTokens = useCallback(async () => {
    try {
      setError(null);

      // Step 1: Get all KOL purchases from last 10 minutes
      const purchases = await getAllKOLPurchases(LOOKBACK_MINUTES);

      if (purchases.length === 0) {
        setTrendingTokens([]);
        setLastUpdate(new Date());
        setIsLoading(false);
        return;
      }

      // Step 2: Group purchases by token
      const tokenPurchases = new Map<string, TokenPurchase[]>();
      for (const purchase of purchases) {
        const existing = tokenPurchases.get(purchase.tokenMint) || [];
        existing.push(purchase);
        tokenPurchases.set(purchase.tokenMint, existing);
      }

      // Step 3: Filter tokens bought by multiple KOLs (at least 2)
      const trendingMints: string[] = [];
      const purchasesByToken = new Map<string, TokenPurchase[]>();

      tokenPurchases.forEach((purchases, mint) => {
        const uniqueKols = new Set(purchases.map((p) => p.kolAddress));
        if (uniqueKols.size >= 1) { // Show all for now, can change to >= 2
          trendingMints.push(mint);
          purchasesByToken.set(mint, purchases);
        }
      });

      if (trendingMints.length === 0) {
        setTrendingTokens([]);
        setLastUpdate(new Date());
        setIsLoading(false);
        return;
      }

      // Step 4: Fetch token info for all trending tokens
      const tokenInfoMap = await getMultipleTokenInfo(trendingMints);

      // Step 5: Build trending tokens with enriched data
      const trending: TrendingToken[] = [];

      for (const mint of trendingMints) {
        const tokenInfo = tokenInfoMap.get(mint);
        if (!tokenInfo) continue;

        const purchases = purchasesByToken.get(mint) || [];
        const uniqueKols = new Set(purchases.map((p) => p.kolAddress));

        // Calculate total buy USD (rough estimate)
        const totalBuyUsd = purchases.reduce((sum, p) => sum + (p.amountUsd || 0), 0);

        // Fetch chart data
        const chartData = await getTokenChart(mint, '1H');

        trending.push({
          tokenInfo,
          purchases: purchases.sort((a, b) => b.timestamp - a.timestamp),
          kolCount: uniqueKols.size,
          totalBuyUsd,
          chartData,
        });
      }

      // Sort by KOL count (most trending first)
      trending.sort((a, b) => b.kolCount - a.kolCount);

      setTrendingTokens(trending);
      setLastUpdate(new Date());
    } catch (err) {
      console.error('Error fetching trending tokens:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch trending tokens');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch and polling
  useEffect(() => {
    fetchTrendingTokens();

    const pollInterval = setInterval(() => {
      fetchTrendingTokens();
      setSecondsUntilRefresh(POLL_INTERVAL / 1000);
    }, POLL_INTERVAL);

    return () => clearInterval(pollInterval);
  }, [fetchTrendingTokens]);

  // Countdown timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecondsUntilRefresh((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const refresh = useCallback(() => {
    setIsLoading(true);
    fetchTrendingTokens();
    setSecondsUntilRefresh(POLL_INTERVAL / 1000);
  }, [fetchTrendingTokens]);

  return {
    trendingTokens,
    isLoading,
    error,
    lastUpdate,
    secondsUntilRefresh,
    refresh,
  };
}
