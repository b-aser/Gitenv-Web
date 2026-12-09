"use client";
import { useTheme } from "next-themes";
import { Card } from "../ui/card";

import { useSyncExternalStore } from "react";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";

const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];
const emptySubscribe = () => () => {};

export function ThemeSwitcher() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const current = mounted ? (resolvedTheme as Theme | undefined) : undefined;
  return (
    <Card className="gap-0 overflow-hidden rounded-none py-0 shadow-none">
      <div className="flex h-32 items-center justify-center border-b">
        <span className="text-4xl font-medium tracking-normal">
          {current ?? ""}
        </span>
      </div>

      <ToggleGroup
        value={current ? [current] : []}
        onValueChange={(v) => {
          const next = v[0];
          if (typeof next === "string") setTheme(next);
        }}
        spacing={0}
        aria-label="Theme"
        className="grid w-full grid-cols-2"
      >
        {THEMES.map((t) => (
          <ToggleGroupItem
            key={t}
            value={t}
            className="h-16 rounded-none text-base uppercase tracking-wide text-muted-foreground first:border-r aria-pressed:bg-muted aria-pressed:text-foreground"
          >
            {t}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Card>
  );
}
