import { useId } from "react";
import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@openreel/ui";
import { useT } from "@openreel/i18n/react";
import {
  useSettingsStore,
  type LiquidGlassMaterial,
  type LiquidGlassQuality,
} from "../../../stores/settings-store";
import { LiquidSurface } from "../../ui/LiquidSurface";

const MATERIAL_OPTIONS: ReadonlyArray<{ value: LiquidGlassMaterial; label: string }> = [
  { value: "clear", label: "Clear glass" },
  { value: "thin", label: "Thin" },
  { value: "regular", label: "Regular" },
  { value: "thick", label: "Thick" },
  { value: "ultra", label: "Ultra" },
  { value: "adaptive", label: "Adaptive" },
];

const QUALITY_OPTIONS: ReadonlyArray<{ value: LiquidGlassQuality; label: string }> = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "ultra", label: "Ultra" },
  { value: "extreme", label: "Extreme" },
];

export function LiquidGlassSection() {
  const t = useT();
  const toggleId = useId();
  const enabled = useSettingsStore((s) => s.liquidGlassEnabled);
  const material = useSettingsStore((s) => s.liquidGlassMaterial);
  const quality = useSettingsStore((s) => s.liquidGlassQuality);
  const setEnabled = useSettingsStore((s) => s.setLiquidGlassEnabled);
  const setMaterial = useSettingsStore((s) => s.setLiquidGlassMaterial);
  const setQuality = useSettingsStore((s) => s.setLiquidGlassQuality);

  return (
    <section className="space-y-3" aria-labelledby="liquid-glass-settings-heading">
      <div>
        <h3 id="liquid-glass-settings-heading" className="text-sm font-medium">
          {t("Liquid Glass")}
        </h3>
        <p className="mt-1 text-xs leading-5 text-fg-2">
          {t("Apply Apple Liquid Glass optical refraction to floating toolbars, notifications, and controls.")}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={toggleId} className="text-xs">
          {t("Enable Liquid Glass")}
        </Label>
        <Switch
          id={toggleId}
          checked={enabled}
          onCheckedChange={setEnabled}
        />
      </div>

      {enabled && (
        <div className="space-y-3 pt-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-fg-2">{t("Glass material")}</span>
            <Select
              value={material}
              onValueChange={(value) => setMaterial(value as LiquidGlassMaterial)}
            >
              <SelectTrigger
                aria-label={t("Glass material")}
                className="h-8 w-full rounded-md bg-bg-2 px-2 text-xs sm:w-[180px]"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MATERIAL_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {t(option.label)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-fg-2">{t("Optics quality")}</span>
            <Select
              value={quality}
              onValueChange={(value) => setQuality(value as LiquidGlassQuality)}
            >
              <SelectTrigger
                aria-label={t("Optics quality")}
                className="h-8 w-full rounded-md bg-bg-2 px-2 text-xs sm:w-[180px]"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {QUALITY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {t(option.label)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-fg-2">{t("Live preview")}</span>
            <div
              className="relative flex h-20 items-center justify-center overflow-hidden rounded-lg border border-border"
              style={{
                background:
                  "radial-gradient(circle at 20% 30%, #10b981, transparent 55%), radial-gradient(circle at 80% 70%, #6366f1, transparent 55%), linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f766e 100%)",
              }}
            >
              <LiquidSurface
                borderRadius={14}
                material={material}
                quality={quality}
                liquidPress
                data-testid="liquid-glass-preview"
                className="px-4 py-2 text-xs font-medium text-fg shadow-md"
              >
                <span>{t("OpenReel · Liquid Glass")}</span>
              </LiquidSurface>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
