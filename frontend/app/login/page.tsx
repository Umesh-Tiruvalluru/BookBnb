"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setError("");
    try {
      await login(data.email, data.password);
      toast.success("Welcome back!");
      router.push("/properties");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <p className="section-label mb-3">Sign In</p>
          <h1 className="font-heading text-4xl font-bold">Welcome Back</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="bg-[#dc2626]/5 text-[#dc2626] px-4 py-3 text-sm border-l-2 border-[#dc2626]">
              {error}
            </div>
          )}

          <div>
            <label className="section-label block mb-2">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              className="input-underline"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-sm text-[#dc2626] mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="section-label block mb-2">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              className="input-underline"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-sm text-[#dc2626] mt-1">{errors.password.message}</p>
            )}
          </div>

          <button type="submit" className="btn-filled w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-sm text-[#060606]/50 mt-8">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-[#25be5f] hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
