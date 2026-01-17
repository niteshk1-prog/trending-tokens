'use client';

import { useState, useEffect } from 'react';
import { fetchKOLWallets } from '@/lib/kols';
import { shortenAddress } from '@/lib/utils';
import { KOLWallet } from '@/lib/types';

export default function KOLWalletList() {
  const [kols, setKols] = useState<KOLWallet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadKOLs() {
      try {
        const wallets = await fetchKOLWallets();
        setKols(wallets);
      } catch (err) {
        setError('Failed to load KOL wallets');
      } finally {
        setIsLoading(false);
      }
    }
    loadKOLs();
  }, []);

  return (
    <div className="bg-gray-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold">Tracked KOL Wallets</h3>
        <span className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded">
          via Kolscan
        </span>
      </div>

      {isLoading ? (
        <div className="text-center py-4">
          <div className="inline-block w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 text-sm mt-2">Loading KOLs...</p>
        </div>
      ) : error ? (
        <p className="text-red-400 text-sm">{error}</p>
      ) : (
        <>
          <p className="text-gray-400 text-xs mb-3">{kols.length} wallets tracked</p>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {kols.slice(0, 20).map((kol) => (
              <div
                key={kol.address}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-xs font-bold text-white">
                    {kol.label.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-white truncate max-w-[100px]">{kol.label}</span>
                </div>
                <a
                  href={`https://solscan.io/account/${kol.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 font-mono text-xs transition-colors"
                >
                  {shortenAddress(kol.address)}
                </a>
              </div>
            ))}
            {kols.length > 20 && (
              <p className="text-gray-500 text-xs text-center pt-2">
                +{kols.length - 20} more wallets
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
