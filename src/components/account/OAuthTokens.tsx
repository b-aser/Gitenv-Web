"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { toast } from "../ui/toast";

type SessionItem = {
  id: string;
  token: string;
  expiresAt: string | Date;
  createdAt: string | Date;
  userAgent?: string | null;
  ipAddress?: string | null;
};

function formatTokenLabel(token: string): string {
  return token.length > 8 ? `${token.slice(0, 6)}…` : token;
}

// function formatSourceLabel(
//   userAgent?: string | null,
//   ipAddress?: string | null,
// ): string {
//   if (!userAgent) return ipAddress || "Web";
//   const ua = userAgent.toLowerCase();
//   if (
//     ua.includes("gitenv") ||
//     ua.includes("cli") ||
//     ua.includes("node") ||
//     ua.includes("curl")
//   ) {
//     return "CLI";
//   }
//   if (ua.includes("edg/")) return "Edge";
//   if (ua.includes("chrome/")) return "Chrome";
//   if (ua.includes("firefox/")) return "Firefox";
//   if (ua.includes("safari/")) return "Safari";
//   return userAgent;
// }

// export default function OAuthTokens() {
//   const router = useRouter();
//   const { data: currentSession } = useSession();
//   const [sessions, setSessions] = useState<SessionItem[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [revokingId, setRevokingId] = useState<string | null>(null);

//   useEffect(() => {
//     let active = true;

//     async function loadSessions() {
//       try {
//         const { data, error } = await authClient.listSessions();
//         if (!active) return;
//         if (error) {
//           toast.add({
//             title: "Failed to load tokens",
//             description: error.message || "Please try again.",
//             type: "error",
//           });
//           return;
//         }
//         setSessions(data ?? []);
//       } catch (err: unknown) {
//         if (!active) return;
//         toast.add({
//           title: "Failed to load tokens",
//           description:
//             err instanceof Error ? err.message : "An unexpected error occurred.",
//           type: "error",
//         });
//       } finally {
//         if (active) setIsLoading(false);
//       }
//     }

//     void loadSessions();
//     return () => {
//       active = false;
//     };
//   }, []);

//   const handleRevoke = async (item: SessionItem) => {
//     setRevokingId(item.id);
//     try {
//       const { error } = await authClient.revokeSession({ token: item.token });
//       if (error) {
//         toast.add({
//           title: "Failed to revoke token",
//           description: error.message || "Please try again.",
//           type: "error",
//         });
//         return;
//       }

//       setSessions((prev) => prev.filter((s) => s.id !== item.id));
//       toast.add({
//         title: "Token revoked",
//         description: `Revoked ${formatTokenLabel(item.token)}`,
//         type: "success",
//       });

//       if (item.token === currentSession?.session?.token) {
//         router.push("/login");
//         router.refresh();
//       }
//     } catch (err: unknown) {
//       toast.add({
//         title: "Failed to revoke token",
//         description:
//           err instanceof Error ? err.message : "An unexpected error occurred.",
//         type: "error",
//       });
//     } finally {
//       setRevokingId(null);
//     }
//   };

//   return (
//     <div className="flex flex-col gap-4">
//       <Card className="gap-0 divide-y divide-border overflow-hidden rounded-none py-0 shadow-none">
//         {isLoading ? (
//           <div className="flex items-center gap-2 px-5 py-6 text-sm text-muted-foreground">
//             <Loader2 className="size-4 animate-spin" />
//             <span>Loading active tokens...</span>
//           </div>
//         ) : sessions.length === 0 ? (
//           <div className="px-5 py-6 text-sm text-muted-foreground">
//             No active tokens found.
//           </div>
//         ) : (
//           sessions.map((item) => {
//             const isCurrent = item.token === currentSession?.session?.token;
//             const isExpired = new Date(item.expiresAt).getTime() <= Date.now();
//             const isRevoking = revokingId === item.id;

//             return (
//               <div
//                 key={item.id}
//                 className="flex items-center justify-between gap-4 px-5 py-4"
//               >
//                 <div className="flex min-w-0 flex-col gap-1">
//                   <div className="flex items-center gap-2.5">
//                     <span className="truncate font-mono text-sm font-medium text-foreground">
//                       {formatTokenLabel(item.token)}
//                     </span>
//                     {!isExpired && (
//                       <Badge
//                         variant="outline"
//                         className="rounded-none border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-500"
//                       >
//                         {isCurrent ? "Active · Current" : "Active"}
//                       </Badge>
//                     )}
//                   </div>
//                   <span className="truncate text-xs text-muted-foreground">
//                     {formatSourceLabel(item.userAgent, item.ipAddress)}
//                   </span>
//                 </div>

//                 <Button
//                   type="button"
//                   variant="link"
//                   size="sm"
//                   disabled={isRevoking}
//                   onClick={() => void handleRevoke(item)}
//                   className="h-auto shrink-0 px-0 text-sm font-normal text-muted-foreground underline underline-offset-4 hover:text-destructive"
//                 >
//                   {isRevoking ? "Deleting..." : "Delete"}
//                 </Button>
//               </div>
//             );
//           })
//         )}
//       </Card>

//       <p className="text-sm text-muted-foreground">
//         Generate a new oauth token with{" "}
//         <code className="border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-xs text-foreground">
//           gitenv login
//         </code>{" "}
//         and revoke one with{" "}
//         <code className="border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-xs text-foreground">
//           gitenv logout
//         </code>
//       </p>
//     </div>
//   );
// }


function formatSourceLabel(
  userAgent?: string | null,
  ipAddress?: string | null,
): string {
  if (!userAgent) return ipAddress || "Web";
  const ua = userAgent.toLowerCase();
  if (
    ua.includes("gitenv") ||
    ua.includes("cli") ||
    ua.includes("node") ||
    ua.includes("curl")
  ) {
    return "CLI";
  }
  if (ua.includes("edg/")) return "Edge";
  if (ua.includes("chrome/")) return "Chrome";
  if (ua.includes("firefox/")) return "Firefox";
  if (ua.includes("safari/")) return "Safari";
  return userAgent;
}

export default function OAuthTokens() {
  const router = useRouter();
  const { data: currentSession } = useSession();
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSessions() {
      try {
        const { data, error } = await authClient.listSessions();
        if (!active) return;
        if (error) {
          toast.add({
            title: "Failed to load tokens",
            description: error.message || "Please try again.",
            type: "error",
          });
          return;
        }
        setSessions(data ?? []);
      } catch (err: unknown) {
        if (!active) return;
        toast.add({
          title: "Failed to load tokens",
          description:
            err instanceof Error ? err.message : "An unexpected error occurred.",
          type: "error",
        });
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadSessions();
    return () => {
      active = false;
    };
  }, []);

  const handleRevoke = async (item: SessionItem) => {
    setRevokingId(item.id);
    try {
      const { error } = await authClient.revokeSession({ token: item.token });
      if (error) {
        toast.add({
          title: "Failed to revoke token",
          description: error.message || "Please try again.",
          type: "error",
        });
        return;
      }

      setSessions((prev) => prev.filter((s) => s.id !== item.id));
      toast.add({
        title: "Token revoked",
        description: `Revoked ${formatTokenLabel(item.token)}`,
        type: "success",
      });

      if (item.token === currentSession?.session?.token) {
        router.push("/login");
        router.refresh();
      }
    } catch (err: unknown) {
      toast.add({
        title: "Failed to revoke token",
        description:
          err instanceof Error ? err.message : "An unexpected error occurred.",
        type: "error",
      });
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Card className="gap-0 divide-y divide-border overflow-hidden rounded-none py-0 shadow-none">
        {isLoading ? (
          <div className="flex items-center gap-2 px-5 py-6 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            <span>Loading active tokens...</span>
          </div>
        ) : sessions.length === 0 ? (
          <div className="px-5 py-6 text-sm text-muted-foreground">
            No active tokens found.
          </div>
        ) : (
          sessions.map((item) => {
            const isCurrent = item.token === currentSession?.session?.token;
            const isExpired = new Date(item.expiresAt).getTime() <= Date.now();
            const isRevoking = revokingId === item.id;

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex items-center gap-2.5">
                    <span className="truncate font-mono text-sm font-medium text-foreground">
                      {formatTokenLabel(item.token)}
                    </span>
                    {!isExpired && (
                      <Badge
                        variant="outline"
                        className="rounded-none border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-500"
                      >
                        {isCurrent ? "Active · Current" : "Active"}
                      </Badge>
                    )}
                  </div>
                  <span className="truncate text-xs text-muted-foreground">
                    {formatSourceLabel(item.userAgent, item.ipAddress)}
                  </span>
                </div>

                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  disabled={isRevoking}
                  onClick={() => void handleRevoke(item)}
                  className="h-auto shrink-0 px-0 text-sm font-normal text-muted-foreground underline underline-offset-4 hover:text-destructive"
                >
                  {isRevoking ? "Deleting..." : "Delete"}
                </Button>
              </div>
            );
          })
        )}
      </Card>

      <p className="text-sm text-muted-foreground">
        Generate a new oauth token with{" "}
        <code className="border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-xs text-foreground tracking-wider">
          gitenv login
        </code>{" "}
        and revoke one with{" "}
        <code className="border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-xs text-foreground tracking-wider">
          gitenv logout
        </code>
      </p>
    </div>
  );
}