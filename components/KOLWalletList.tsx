'use client';

import { KOL_WALLETS } from '@/lib/kols';
import { shortenAddress } from '@/lib/utils';

export default function KOLWalletList() {
  return (
    <div className="bg-gray-800 rounded-xl p-4">
      <h3 className="text-white font-semibold mb-3">Tracked KOL Wallets</h3>
      <div className="space-y-2">
        {KOL_WALLETS.map((kol) => (
          <div
            key={kol.address}
            className="flex items-center justify-between text-sm"
          >
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-xs font-bold text-white">
                {kol.label.charAt(0)}
              </div>
              <span className="text-white">{kol.label}</span>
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
      </div>
    </div>
  );
}
