// Exchange Icons - Official brand shapes adapted for dark theme

export function BinanceIcon({ className }: { className?: string }) {
  // Binance: Golden diamond shape
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 2L14.5 4.5L10.5 8.5L8 6L12 2Z" fill="currentColor" />
      <path d="M16 6L18.5 8.5L14.5 12.5L12 10L16 6Z" fill="currentColor" />
      <path d="M20 10L22.5 12.5L18.5 16.5L16 14L20 10Z" fill="currentColor" />
      <path d="M8 6L10.5 8.5L6.5 12.5L4 10L8 6Z" fill="currentColor" />
      <path d="M4 10L6.5 12.5L2.5 16.5L0 14L4 10Z" fill="currentColor" opacity="0" />
      <path d="M12 10L14.5 12.5L10.5 16.5L8 14L12 10Z" fill="currentColor" />
      <path d="M8 14L10.5 16.5L6.5 20.5L4 18L8 14Z" fill="currentColor" />
      <path d="M16 14L18.5 16.5L14.5 20.5L12 18L16 14Z" fill="currentColor" />
      <path d="M12 18L14.5 20.5L12 23L9.5 20.5L12 18Z" fill="currentColor" />
    </svg>
  );
}

export function BybitIcon({ className }: { className?: string }) {
  // Bybit: BYBIT text logo style
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="3" y="6" width="18" height="12" rx="2" fill="currentColor" opacity="0.2" />
      <text x="12" y="14" textAnchor="middle" fontSize="5" fontWeight="bold" fill="currentColor">
        BYBIT
      </text>
    </svg>
  );
}

export function OKXIcon({ className }: { className?: string }) {
  // OKX: 3x3 grid squares pattern
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="4" y="4" width="5" height="5" fill="currentColor" />
      <rect x="10" y="4" width="5" height="5" fill="currentColor" />
      <rect x="4" y="10" width="5" height="5" fill="currentColor" />
      <rect x="15" y="10" width="5" height="5" fill="currentColor" />
      <rect x="10" y="15" width="5" height="5" fill="currentColor" />
      <rect x="15" y="15" width="5" height="5" fill="currentColor" />
    </svg>
  );
}

export function BitgetIcon({ className }: { className?: string }) {
  // Bitget: Arrow/chevron style logo
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M6 8L12 4L18 8L12 12L6 8Z" fill="currentColor" />
      <path d="M6 12L12 16L18 12" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="M6 16L12 20L18 16" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
}

export function GateIcon({ className }: { className?: string }) {
  // Gate.io: Circular G with gradient feel
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="M12 7C9.24 7 7 9.24 7 12s2.24 5 5 5c1.38 0 2.64-.56 3.54-1.46" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="M12 12H17" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function KuCoinIcon({ className }: { className?: string }) {
  // KuCoin: KC hexagon shape
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M12 8L12 16M9 10L12 8L15 10M9 14L12 16L15 14" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function HyperliquidIcon({ className }: { className?: string }) {
  // Hyperliquid: Infinity/wave shape
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M4 12C4 9.79 5.79 8 8 8C9.66 8 11.14 9.01 11.71 10.5L12.29 10.5C12.86 9.01 14.34 8 16 8C18.21 8 20 9.79 20 12C20 14.21 18.21 16 16 16C14.34 16 12.86 14.99 12.29 13.5L11.71 13.5C11.14 14.99 9.66 16 8 16C5.79 16 4 14.21 4 12Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function AsterIcon({ className }: { className?: string }) {
  // Aster: Star/asterisk shape
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M12 6V18M6 12H18M7.76 7.76L16.24 16.24M16.24 7.76L7.76 16.24" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function LighterIcon({ className }: { className?: string }) {
  // Lighter: L shaped bar chart
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="6" y="14" width="4" height="6" fill="currentColor" />
      <rect x="12" y="10" width="4" height="10" fill="currentColor" />
      <rect x="6" y="6" width="4" height="6" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

// Map of exchange IDs to their icons
export const exchangeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  binance: BinanceIcon,
  bybit: BybitIcon,
  okx: OKXIcon,
  bitget: BitgetIcon,
  gate: GateIcon,
  kucoin: KuCoinIcon,
  hyperliquid: HyperliquidIcon,
  aster: AsterIcon,
  lighter: LighterIcon,
};

// Exchange brand colors
export const exchangeColors: Record<string, string> = {
  binance: "#F0B90B",    // Gold
  bybit: "#6B5CE7",      // Purple
  okx: "#FFFFFF",        // White
  bitget: "#00F0FF",     // Cyan
  gate: "#17E6A1",       // Green
  kucoin: "#24AE8F",     // Teal
  hyperliquid: "#4EEBC2", // Mint
  aster: "#F5D69C",      // Beige
  lighter: "#6366F1",    // Indigo
};

// Exchange types
export type ExchangeType = "CEX" | "DEX";

export const exchangeTypes: Record<string, ExchangeType> = {
  binance: "CEX",
  bybit: "CEX",
  okx: "CEX",
  bitget: "CEX",
  gate: "CEX",
  kucoin: "CEX",
  hyperliquid: "DEX",
  aster: "DEX",
  lighter: "DEX",
};
