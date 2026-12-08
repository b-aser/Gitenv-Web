import { Suspense } from "react";
import { redirectIfAuthenticated } from "@/lib/session";

async function AuthGate({ children }: { children: React.ReactNode }) {
  await redirectIfAuthenticated();
  return <>{children}</>;
}

export default function AuthLayout({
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
        <AuthGate>{children}</AuthGate>
      </Suspense>
    </div>
  );
}
