"use client";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "@/lib/auth-client";
import { toast } from "../ui/toast";
import { GithubBadge } from "@thesvg/react";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../ui/input-group";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
type LoginFormValues = z.infer<typeof loginSchema>;

function PasswordInput({
  show,
  onToggle,
  toggleLabel,
  disabled,
  ...props
}: Omit<React.ComponentProps<typeof InputGroupInput>, "type"> & {
  show: boolean;
  onToggle: () => void;
  toggleLabel: string;
}) {
  return (
    <InputGroup>
      <InputGroupInput
        type={show ? "text" : "password"}
        placeholder="••••••••"
        autoComplete="new-password"
        disabled={disabled}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          disabled={disabled}
          aria-label={toggleLabel}
          aria-pressed={show}
          onClick={onToggle}
        >
          {show ? <EyeOff /> : <Eye />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}

export default function LoginDialog() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (value: LoginFormValues) => {
    setIsLoading(true);
    setServerError(null);

    try {
      const { error } = await signIn.email({
        email: value.email,
        password: value.password,
      });
      if (error) {
        const message = error.message || "Invalid email or password.";
        setServerError(message);
        toast.add({
          title: "Sign in failed",
          description: message,
          type: "error",
        });
        setIsLoading(false);
        return;
      }
      toast.add({
        title: "Welcome back!",
        description: "You have signed in successfully.",
        type: "success",
      });

      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "An unexpected error occurred. Please try again.";
      setServerError(message);
      toast.add({
        title: "Sign in error",
        description: message,
        type: "error",
      });
      setIsLoading(false);
    }
  };

  const handleSocial = async (provider: string) => {
    setIsLoading(true);
    setServerError(null);
    try {
      const { error } = await signIn.social({
        provider: provider,
      });
      if (error) {
        const message = error.message || "Invalid email or password.";
        setServerError(message);
        toast.add({
          title: "Sign in failed",
          description: message,
          type: "error",
        });
        setIsLoading(false);
        return;
      }
      toast.add({
        title: "Welcome back!",
        description: "You have signed in successfully.",
        type: "success",
      });

      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "An unexpected error occurred. Please try again.";
      setServerError(message);
      toast.add({
        title: "Sign in error",
        description: message,
        type: "error",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6")}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>Login with your Github account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <Field>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocial("github")}
                  disabled={isLoading}
                >
                  <GithubBadge className="h-6 w-6" />
                  Login with Github
                </Button>
              </Field>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                Or continue with
              </FieldSeparator>
              {serverError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
                >
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  autoComplete="email"
                  disabled={isLoading}
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                {errors.email && (
                  <FieldError>{errors.email.message}</FieldError>
                )}
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <a
                    href="/forget-password"
                    className="ml-auto text-xs text-muted-foreground underline-offset-4 hover:underline"
                    onClick={(e) => {
                      e.preventDefault();
                      toast.add({
                        title: "Password reset",
                        description:
                          "Password reset is not configured yet. Please sign up with a new account or check back later.",
                        type: "info",
                      });
                    }}
                  >
                    Forgot your password?
                  </a>
                </div>
                <PasswordInput
                  id="password"
                  show={showPassword}
                  onToggle={() => setShowPassword((prev) => !prev)}
                  toggleLabel={showPassword ? "Hide password" : "Show password"}
                  disabled={isLoading}
                  aria-invalid={!!errors.password}
                  {...register("password")}
                />
                {errors.password && (
                  <FieldError>{errors.password.message}</FieldError>
                )}
              </Field>
              <Field>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading && (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  )}
                  {isLoading ? "Signing in..." : "Login"}
                </Button>
                <FieldDescription className="text-center">
                  Don&apos;t have an account? <a href="/signup">Sign up</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription>
    </div>
  );
}
