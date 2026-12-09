"use client";
import { authClient, useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "../ui/toast";
import { Card } from "../ui/card";
import { Globe, Loader2 } from "lucide-react";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";

type TimezoneOption = {
  value: string;
  label: string;
  offsetMiutes: number;
};

function parseOffsetMinutes(offsetLabel: string): number {
  if (offsetLabel === "GMT" || offsetLabel === "UTC") return 0;

  const match = /^GMT([+-])(\d{2}):(\d{2})$/.exec(offsetLabel);
  if (!match) return 0;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3]));
}

function getTimezoneOption(referenceDate: Date): TimezoneOption[] {
  const zones =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : ["UTC"];

  const options = zones.map((tz) => {
    let offset = "GMT+00:00";
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        timeZoneName: "longOffset",
      }).formatToParts(referenceDate);
      const rawOffset =
        parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
      offset = rawOffset === "GMT" ? "GMT+00:00" : rawOffset;
    } catch (error) {
      offset = "GMT+00:00";
    }

    const city = (tz.split("/").pop() ?? tz).replaceAll("_", " ");

    return {
      value: tz,
      label: `(${offset}) ${city}`,
      offsetMiutes: parseOffsetMinutes(offset),
    };
  });
  return options.sort(
    (a, b) => a.offsetMiutes - b.offsetMiutes || a.label.localeCompare(b.label),
  );
}

function formatClock(timestamp: number | null, timeZone: string): string {
  if (timestamp === null) return "--:--";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(timestamp));
  } catch (error) {
    return "--:--";
  }
}

function subscribeToClock(callback: () => void) {
  const id = setInterval(callback, 15_000);
  return () => clearInterval(id);
}

function getClockTick() {
  return Math.floor(Date.now() / 15_000) * 15_000;
}

export default function TimezoneSwitcher() {
  const router = useRouter();
  const { data: session } = useSession();
  const [draftTimezone, setDraftTimezone] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const now = useSyncExternalStore(subscribeToClock, getClockTick, () => null);
  const referenceDate =
    now === null ? 0 : Math.floor(now / 86_400_000) * 86_400_000;
  const options = useMemo(
    () => getTimezoneOption(new Date(referenceDate)),
    [referenceDate],
  );

  const savedTimezone = session?.user.timezone || "UTC";
  const selectedTimezone = draftTimezone ?? savedTimezone;
  const selectedOption = options.find((opt) => opt.value === selectedTimezone);
  const isDirty = selectedTimezone !== savedTimezone;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { error } = await authClient.updateUser({
        timezone: selectedTimezone,
      });
      if (error) {
        toast.add({
          title: "Failed to update timezone",
          description: error.message || "Please try again.",
          type: "error",
        });
        return;
      }

      setDraftTimezone(null);
      toast.add({
        title: "Timezone updated",
        description: selectedOption?.label ?? selectedTimezone,
        type: "success",
      });
      router.refresh();
    } catch (err: unknown) {
      toast.add({
        title: "Failed to update timezone",
        description:
          err instanceof Error ? err.message : "An unexpected error occurred.",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="gap-0 overflow-hidden py-0 ">
      <div className="flex items-center gap-6 border-b px-6 py-6">
        <div
          aria-label="Current time in selected timezone"
          className="relative flex size-16 shrink-0 items-center justify-center rounded-full border border-border/60 bg-muted/20"
        >
          <Globe
            className="absolute size-14 text-muted-foreground/20"
            strokeWidth={1}
            aria-hidden
          />
          <span className="relative bg-card/70 px-1 font-mono text-sm font-medium tracking-tight text-foreground">
            {formatClock(now, selectedTimezone)}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Label
            htmlFor="timezone-select"
            className="text-sm font-medium text-foreground"
          >
            TimeZone
          </Label>
          <Select
            value={selectedTimezone}
            onValueChange={(value) => {
              if (value) setDraftTimezone(value);
            }}
            disabled={isSaving}
          >
            <SelectTrigger
              id="timezone-select"
              className="h-10 w-full px-3 text-sm"
            >
              <SelectValue placeholder="Select a timezone">
                {selectedOption?.label ?? selectedTimezone}
              </SelectValue>
            </SelectTrigger>
            <SelectContent
              align="start"
              alignItemWithTrigger={false}
              className="max-h-72 "
            >
              {options.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="text-sm"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="p-4">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving || !isDirty}
          onClick={() => void handleSave()}
          className="w-full text-xs tracking-wider uppercase"
        >
          {isSaving && <Loader2 className="mr-2 size-4 animate-spin" />}
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>
    </Card>
  );
}
