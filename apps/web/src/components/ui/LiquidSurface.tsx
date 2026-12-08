import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { LiquidGlass } from "quick-liquid/react";
import type { LiquidGlassConfig } from "quick-liquid/core";
import {
  useSettingsStore,
  type LiquidGlassMaterial,
  type LiquidGlassQuality,
} from "../../stores/settings-store";

function detectDocumentAppearance(): "light" | "dark" | "auto" {
  if (typeof document === "undefined") return "auto";
  const root = document.documentElement;
  const attr = root.getAttribute("data-theme");
  if (attr === "dark" || root.classList.contains("dark")) return "dark";
  if (attr === "light") return "light";
  return "auto";
}

function canRunLiquidOptics(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return false;
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return false;
  if (typeof HTMLCanvasElement === "undefined" || typeof HTMLCanvasElement.prototype.toBlob !== "function") {
    return false;
  }
  return true;
}

export interface LiquidSurfaceProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  borderRadius?: number;
  material?: LiquidGlassMaterial;
  quality?: LiquidGlassQuality;
  liquidPress?: boolean;
  enabled?: boolean;
  role?: string;
  "aria-label"?: string;
  "data-testid"?: string;
}

export function LiquidSurface({
  children,
  className,
  style,
  borderRadius = 12,
  material,
  quality,
  liquidPress = false,
  enabled = true,
  role,
  "aria-label": ariaLabel,
  "data-testid": dataTestId,
}: LiquidSurfaceProps) {
  const storeEnabled = useSettingsStore((s) => s.liquidGlassEnabled);
  const storeMaterial = useSettingsStore((s) => s.liquidGlassMaterial);
  const storeQuality = useSettingsStore((s) => s.liquidGlassQuality);

  const [appearance, setAppearance] = useState<"light" | "dark" | "auto">(
    detectDocumentAppearance,
  );

  useEffect(() => {
    if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
    const update = () => setAppearance(detectDocumentAppearance());
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    return () => observer.disconnect();
  }, []);

  const isActive = enabled && storeEnabled;
  const resolvedMaterial = material ?? storeMaterial;
  const resolvedQuality = quality ?? storeQuality;
  const opticsSupported = useMemo(canRunLiquidOptics, []);

  const config = useMemo<Partial<LiquidGlassConfig>>(
    () => ({
      material: resolvedMaterial,
      quality: resolvedQuality,
      borderRadius,
      appearance,
      refractionMode: "auto",
      respectPreferences: true,
    }),
    [appearance, borderRadius, resolvedMaterial, resolvedQuality],
  );

  const glassState = isActive ? resolvedMaterial : "off";

  if (!isActive || !opticsSupported) {
    return (
      <div
        role={role}
        aria-label={ariaLabel}
        data-testid={dataTestId}
        data-liquid-glass={glassState}
        className={className}
        style={style}
      >
        {children}
      </div>
    );
  }

  return (
    <LiquidGlass
      active={isActive}
      config={config}
      liquidPress={liquidPress}
      role={role}
      aria-label={ariaLabel}
      data-testid={dataTestId}
      data-liquid-glass={glassState}
      className={className}
      style={style}
    >
      {children}
    </LiquidGlass>
  );
}
