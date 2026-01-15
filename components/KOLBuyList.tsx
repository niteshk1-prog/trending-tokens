'use client';

import { TokenPurchase } from '@/lib/types';
import { formatTimeAgo, shortenAddress, shortenSignature, formatUsd } from '@/lib/utils';

interface KOLBuyListProps {
  purchases: TokenPurchase[];
}

export default function KOLBuyList({ purchases }: KOLBuyListProps) {
  if (purchases.length === 0) {
    return <p className="text-gray-500 text-sm">No purchases</p>;
  }

  return (
    <div className="space-y-2">
      {purchases.slice(0, 5).map((purchase) => (
        <div
          key={purchase.signature}
          className="flex items-center justify-between text-sm bg-gray-700/50 rounded px-2 py-1.5"
        >
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-xs font-bold">
              {purchase.kolLabel.charAt(0)}
            </div>
            <div>
              <p className="text-white text-xs font-medium">{purchase.kolLabel}</p>
              <p className="text-gray-500 text-xs">{shortenAddress(purchase.kolAddress)}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-gray-400 text-xs">{formatTimeAgo(purchase.timestamp)}</p>
            <a
              href={`https://solscan.io/tx/${purchase.signature}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 text-xs"
            >
              {shortenSignature(purchase.signature)}
            </a>
          </div>
        </div>
      ))}
      {purchases.length > 5 && (
        <p className="text-gray-500 text-xs text-center">
          +{purchases.length - 5} more purchases
        </p>
      )}
    </div>
  );
}
