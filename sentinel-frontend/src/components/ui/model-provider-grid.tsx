"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  modelProviderIcons,
  modelProviderColors,
} from "@/components/icons/ai-models";

interface ModelProvider {
  value: string;
  label: string;
}

interface ModelProviderGridProps {
  providers: ModelProvider[];
  selected: string;
  onSelect: (value: string) => void;
  className?: string;
}

export function ModelProviderGrid({
  providers,
  selected,
  onSelect,
  className,
}: ModelProviderGridProps) {
  return (
    <div className={cn("grid grid-cols-2 md:grid-cols-4 gap-4", className)}>
      {providers.map((provider) => {
        const Icon = modelProviderIcons[provider.value];
        const brandColor = modelProviderColors[provider.value];
        const isSelected = selected === provider.value;

        return (
          <button
            key={provider.value}
            onClick={() => onSelect(provider.value)}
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
                  className="flex items-center justify-center w-5 h-5 rounded-full"
                  style={{ backgroundColor: brandColor }}
                >
                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                </div>
              </div>
            )}

            {/* Icon container */}
            <div
              className={cn(
                "flex items-center justify-center w-12 h-12 rounded-full mb-3",
                "bg-muted/50 transition-colors"
              )}
              style={{
                color: brandColor,
              }}
            >
              {Icon && <Icon className="w-6 h-6" />}
            </div>

            {/* Label */}
            <span className="font-medium text-sm text-foreground">
              {provider.label}
            </span>

            {/* Value display (lowercase) */}
            <span className="text-xs text-muted-foreground/60 mt-1">
              {provider.value}
            </span>
          </button>
        );
      })}
    </div>
  );
}
