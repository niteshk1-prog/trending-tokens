'use client';

interface RefreshTimerProps {
  seconds: number;
  lastUpdate: Date | null;
  onRefresh: () => void;
  isLoading: boolean;
}

export default function RefreshTimer({
  seconds,
  lastUpdate,
  onRefresh,
  isLoading,
}: RefreshTimerProps) {
  return (
    <div className="flex items-center justify-between bg-gray-800 rounded-lg px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isLoading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'
            }`}
          />
          <span className="text-gray-400 text-sm">
            {isLoading ? 'Updating...' : 'Live'}
          </span>
        </div>
        {lastUpdate && (
          <span className="text-gray-500 text-xs">
            Last update: {lastUpdate.toLocaleTimeString()}
          </span>
        )}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-gray-400 text-sm">
          Next refresh in <span className="text-white font-mono">{seconds}s</span>
        </span>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="px-3 py-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white text-sm rounded transition-colors"
        >
          Refresh
        </button>
      </div>
    </div>
  );
}
