'use client';

import { useTrendingTokens } from '@/hooks/useTrendingTokens';
import TokenCard from '@/components/TokenCard';
import RefreshTimer from '@/components/RefreshTimer';
import KOLWalletList from '@/components/KOLWalletList';

export default function Home() {
  const {
    trendingTokens,
    isLoading,
    error,
    lastUpdate,
    secondsUntilRefresh,
    refresh,
  } = useTrendingTokens();

  return (
    <main className="min-h-screen p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Trending Tokens
          </h1>
          <p className="text-gray-400">
            Tokens bought by multiple KOLs in the last 10 minutes
          </p>
        </div>

        {/* Refresh Timer */}
        <div className="mb-6">
          <RefreshTimer
            seconds={secondsUntilRefresh}
            lastUpdate={lastUpdate}
            onRefresh={refresh}
            isLoading={isLoading}
          />
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/50 border border-red-700 rounded-lg">
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Trending Tokens Grid */}
          <div className="lg:col-span-3">
            {isLoading && trendingTokens.length === 0 ? (
              <div className="text-center py-16">
                <div className="inline-block w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-400 mt-4">Scanning KOL wallets...</p>
              </div>
            ) : trendingTokens.length === 0 ? (
              <div className="text-center py-16 bg-gray-800 rounded-xl">
                <div className="text-6xl mb-4">🔍</div>
                <h2 className="text-xl text-white mb-2">No trending tokens yet</h2>
                <p className="text-gray-500">
                  No KOL purchases detected in the last 10 minutes.
                </p>
                <p className="text-gray-600 text-sm mt-2">
                  The tracker will automatically refresh every 30 seconds.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trendingTokens.map((token) => (
                  <TokenCard key={token.tokenInfo.mint} token={token} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <KOLWalletList />
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-600 text-sm">
          <p>Tracking {5} KOL wallets on Solana Mainnet</p>
          <p className="text-xs mt-1">Data refreshes every 30 seconds</p>
        </footer>
      </div>
    </main>
  );
}
