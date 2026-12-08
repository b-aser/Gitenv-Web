"use client";
import Image from "next/image";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import LoginDialog from "@/components/auth/LoginDialog";
import SignupDialog from "@/components/auth/SignupDialog";

export default function Home() {
  const [openLogin, setOpenLogin] = useState(false);
  const [openSignup, setOpenSignup] = useState(false);
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-16 text-foreground">
      <main className="flex w-full max-w-md flex-col items-center border border-border bg-card p-10 text-center">
        <div className="mb-8 flex items-center gap-3">
          <Image
            src="/vercel.svg"
            alt="Gitenv logo placeholder"
            width={24}
            height={21}
            className="h-5 w-auto invert dark:invert-0"
            priority
          />
          <span className="text-xl font-semibold tracking-tight">Gitenv</span>
        </div>

        <h1 className="mb-3 text-2xl font-semibold tracking-tight">
          Welcome to Gitenv
        </h1>
        <p className="mb-8 text-sm leading-relaxed text-muted-foreground">
          Manage your environment variables cleanly across projects and teams.
          Log in to your account or sign up to get started.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Dialog open={openLogin} onOpenChange={setOpenLogin}>
            <DialogTrigger render={<Button variant="outline">Login</Button>} />
            <DialogContent>
              <LoginDialog />
            </DialogContent>
          </Dialog>

          <Dialog open={openSignup} onOpenChange={setOpenSignup}>
            <DialogTrigger
              render={
                <Button variant="default" className="lg">
                  Signup
                </Button>
              }
            />
            <DialogContent>
              <SignupDialog />
            </DialogContent>
          </Dialog>

          {/* <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "flex-1",
            )}
          >
            Log in
          </Link> */}
          {/* <Link
            href="/signup"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "flex-1",
            )}
          >
            Sign up
          </Link> */}
        </div>
      </main>
    </div>
  );
}
