import Image from "next/image";
import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-16 text-foreground">
      <Card className="w-full max-w-md border border-border p-8 text-center ring-0">
        <CardHeader className="items-center justify-items-center gap-4 px-0">
          <div className="flex items-center gap-2.5">
            <Image
              src="/vercel.svg"
              alt="Gitenv logo placeholder"
              width={20}
              height={18}
              className="h-4 w-auto invert dark:invert-0"
              priority
            />
            <span className="text-base font-semibold tracking-tight">
              Gitenv
            </span>
          </div>

          <div className="inline-flex items-center gap-2 border border-border bg-muted px-2.5 py-1 font-mono text-xs font-medium text-muted-foreground">
            <FileQuestion className="size-3.5" aria-hidden />
            <span>ERROR 404</span>
          </div>

          <CardTitle className="text-2xl font-semibold tracking-tight">
            Page not found
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            The page you&apos;re looking for doesn&apos;t exist or may have been
            moved.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-3 px-0 pt-2 sm:flex-row">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "flex-1"
            )}
          >
            Back to home
          </Link>
          <Link
            href="/account"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "flex-1"
            )}
          >
            Go to account
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
