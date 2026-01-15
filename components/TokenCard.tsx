'use client';

import { TrendingToken } from '@/lib/types';
import { formatUsd, formatPercent } from '@/lib/utils';
import PriceChart from './PriceChart';
import KOLBuyList from './KOLBuyList';
import Image from 'next/image';

interface TokenCardProps {
  token: TrendingToken;
}

export default function TokenCard({ token }: TokenCardProps) {
  const { tokenInfo, purchases, kolCount, chartData } = token;
  const isPositive = tokenInfo.priceChange24h >= 0;

  return (
    <div className="bg-gray-800 rounded-xl p-5 hover:bg-gray-750 transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {tokenInfo.logoUrl ? (
            <Image
              src={tokenInfo.logoUrl}
              alt={tokenInfo.symbol}
              width={40}
              height={40}
              className="rounded-full"
            />
          ) : (
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {tokenInfo.symbol.slice(0, 2)}
              </span>
            </div>
          )}
          <div>
            <h3 className="text-white font-semibold">{tokenInfo.symbol}</h3>
            <p className="text-gray-400 text-sm">{tokenInfo.name}</p>
          </div>
        </div>
        <div className="bg-purple-600 px-2 py-1 rounded">
          <span className="text-white text-sm font-bold">{kolCount} KOL{kolCount > 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Price Info */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-gray-400 text-xs mb-1">Price</p>
          <p className="text-white font-semibold">{formatUsd(tokenInfo.price)}</p>
        </div>
        <div>
          <p className="text-gray-400 text-xs mb-1">24h Change</p>
          <p className={`font-semibold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
            {formatPercent(tokenInfo.priceChange24h)}
          </p>
        </div>
        <div>
          <p className="text-gray-400 text-xs mb-1">Market Cap</p>
          <p className="text-white">{formatUsd(tokenInfo.marketCap)}</p>
        </div>
        <div>
          <p className="text-gray-400 text-xs mb-1">24h Volume</p>
          <p className="text-white">{formatUsd(tokenInfo.volume24h)}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="mb-4 bg-gray-900 rounded-lg p-2">
        <PriceChart data={chartData} height={60} />
      </div>

      {/* KOL Purchases */}
      <div>
        <p className="text-gray-400 text-xs mb-2">Recent KOL Purchases</p>
        <KOLBuyList purchases={purchases} />
      </div>

      {/* Links */}
      <div className="mt-4 pt-3 border-t border-gray-700 flex gap-3">
        <a
          href={`https://birdeye.so/token/${tokenInfo.mint}?chain=solana`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-purple-400 hover:text-purple-300 text-xs transition-colors"
        >
          Birdeye →
        </a>
        <a
          href={`https://dexscreener.com/solana/${tokenInfo.mint}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-purple-400 hover:text-purple-300 text-xs transition-colors"
        >
          DEXScreener →
        </a>
        <a
          href={`https://solscan.io/token/${tokenInfo.mint}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-purple-400 hover:text-purple-300 text-xs transition-colors"
        >
          Solscan →
        </a>
      </div>
    </div>
  );
}
