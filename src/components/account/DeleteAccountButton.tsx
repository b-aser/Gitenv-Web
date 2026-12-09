"use client";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { authClient } from "@/lib/auth-client";
import { toast } from "../ui/toast";

export function DeleteAccountButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const session = authClient.useSession();
  const CONFIRM_EMAIL = session?.data?.user.email;
  async function onDelete() {
    setPending(true);
    setError(null);

    try {
      const { error } = await authClient.deleteUser();
      if (error) {
        const message =
          error.message || "Something wrong happend, please try again later!";
        toast.add({
          title: "Account Deletion failed",
          description: message,
          type: "error",
        });
      }
      router.push("/signup");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setPending(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) {
          setValue("");
          setError(null);
        }
      }}
    >
      <AlertDialogTrigger className="w-full">
        <Button variant="destructive" className="w-full h-10  uppercase tracking-wide bg-transparent">
          Delete account
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-destructive">
            Delete your account?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes your account and cannot be undone. Type{" "}
            <span className="font-mono font-bold text-[#e8e2d0]">
              {CONFIRM_EMAIL}
            </span>{" "}
            to confirm.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={CONFIRM_EMAIL}
          autoComplete="off"
          className="font-mono"
        />
        {error && <p className="text-sm text-destructive">{error}</p>}

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
          variant="destructive"
            onClick={onDelete}
            disabled={value !== CONFIRM_EMAIL || pending}

          >
            {pending ? "Deleting..." : "Delete Account"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
