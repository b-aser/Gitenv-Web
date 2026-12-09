import { Suspense } from "react";
import { requireSession } from "@/lib/session";
import NavBar from "@/components/NavBar";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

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
        <ProtectedGate>
          {/* <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        > */}
          {/* NAV */}
          <NavBar />
          <main className="min-h-screen py-10">
            <TooltipProvider>{children}</TooltipProvider>
          </main>
          {/* </ThemeProvider> */}
        </ProtectedGate>
      </Suspense>
    </div>
  );
}
