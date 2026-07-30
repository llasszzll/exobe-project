"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInDefaultValues } from "@/lib/constants";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { toast } from "sonner";

const roleRedirect: Record<string, string> = {
  admin: "/admin/overview",
  vendor: "/vendor/dashboard",
  customer: "/",
};

const SignInPage = () => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Invalid email or password");
        setLoading(false);
        return;
      }

      // The session cookie set by signIn() may not be readable on the very next
      // tick, so poll briefly until the role resolves before routing. Defaulting
      // to "customer" too early would send an admin/vendor to the storefront.
      let role = "customer";
      for (let i = 0; i < 6; i++) {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        const session = await res.json();
        if (session?.user?.role) {
          role = session.user.role;
          break;
        }
        await new Promise((r) => setTimeout(r, 150));
      }

      toast.success("Signed in successfully");
      // Hard navigation so server components (header, admin/vendor layouts) and
      // the proxy re-read the fresh session cookie — avoids stale RSC cache.
      window.location.assign(roleRedirect[role] || "/");
    } catch {
      toast.error("Something went wrong");
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-4">
      <CardHeader className="space-y-1 text-center">
        <div className="flex justify-center mb-4">
          <div className="h-12 w-12 rounded-full bg-gradient-exobe flex-center">
            <span className="text-white font-bold text-xl">e</span>
          </div>
        </div>
        <CardTitle className="text-2xl">Welcome back</CardTitle>
        <CardDescription>Sign in to your eXobe account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={signInDefaultValues.email}
              required
              autoComplete="email"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder={signInDefaultValues.password}
              required
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full bg-exobe-red hover:bg-exobe-red/90" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="text-exobe-red hover:underline">
            Sign up
          </Link>
        </p>
      </CardContent>
    </Card>
  );
};

export default SignInPage;
