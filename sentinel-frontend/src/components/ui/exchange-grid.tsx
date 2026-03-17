"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  exchangeIcons,
  exchangeColors,
  exchangeTypes,
  ExchangeType,
} from "@/components/icons/exchanges";

interface Exchange {
  value: string;
  label: string;
}

interface ExchangeGridProps {
  exchanges: Exchange[];
  selected: string;
  onSelect: (value: string) => void;
  className?: string;
}

export function ExchangeGrid({
  exchanges,
  selected,
  onSelect,
  className,
}: ExchangeGridProps) {
  // Group exchanges by type
  const cexExchanges = exchanges.filter((e) => exchangeTypes[e.value] === "CEX");
  const dexExchanges = exchanges.filter((e) => exchangeTypes[e.value] === "DEX");

  const renderExchangeCard = (exchange: Exchange) => {
    const Icon = exchangeIcons[exchange.value];
    const brandColor = exchangeColors[exchange.value];
    const isSelected = selected === exchange.value;
    const type = exchangeTypes[exchange.value];

    return (
      <button
        key={exchange.value}
        onClick={() => onSelect(exchange.value)}
        className={cn(
          "relative flex flex-col items-center p-4 rounded-xl",
          "border transition-all duration-200",
          "hover:border-primary/50 hover:bg-muted/30",
          isSelected
            ? "border-primary bg-primary/5 ring-1 ring-primary/20"
            : "border-border bg-card"
        )}
      >
        {/* Check indicator */}
        {isSelected && (
          <div className="absolute top-2 right-2">
            <div
              className="flex items-center justify-center w-5 h-5 rounded-full bg-primary"
            >
              <Check className="w-3 h-3 text-white" strokeWidth={3} />
            </div>
          </div>
        )}

        {/* Icon container */}
        <div
          className={cn(
            "flex items-center justify-center w-12 h-12 rounded-xl mb-3",
            "bg-muted/50 transition-colors"
          )}
          style={{
            color: brandColor,
          }}
        >
          {Icon && <Icon className="w-6 h-6" />}
        </div>

        {/* Label */}
        <span className="font-medium text-sm text-foreground text-center">
          {exchange.label}
        </span>

        {/* Type badge */}
        <span
          className={cn(
            "mt-2 px-2 py-0.5 rounded-full text-xs",
            type === "CEX"
              ? "bg-cyan-500/20 text-cyan-400"
              : "bg-purple-500/20 text-purple-400"
          )}
        >
          {type}
        </span>
      </button>
    );
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* CEX Section */}
      {cexExchanges.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-cyan-400 mb-3">
            中心化交易所 (CEX)
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {cexExchanges.map(renderExchangeCard)}
          </div>
        </div>
      )}

      {/* DEX Section */}
      {dexExchanges.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-purple-400 mb-3">
            去中心化交易所 (DEX)
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {dexExchanges.map(renderExchangeCard)}
          </div>
        </div>
      )}
    </div>
  );
}
