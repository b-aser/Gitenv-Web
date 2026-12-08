import { Suspense } from "react";
import { requireSession } from "@/lib/session";

async function ProtectedGate({ children }: { children: React.ReactNode }) {
  await requireSession();
  return <>{children}</>;
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <Suspense
        fallback={
          <div className="flex h-svh items-center justify-center text-sm text-muted-foreground">
            Loading...
          </div>
        }
      >
        <ProtectedGate>{children}</ProtectedGate>
      </Suspense>
    </div>
  );
}
