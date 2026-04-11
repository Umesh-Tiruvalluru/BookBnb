"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

const registerSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser } = useAuth();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setError("");
    try {
      await registerUser(data.email, data.password, data.firstName, data.lastName);
      toast.success("Account created successfully!");
      router.push("/properties");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <p className="section-label mb-3">Create Account</p>
          <h1 className="font-heading text-4xl font-bold">Join CozyStay</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="bg-[#dc2626]/5 text-[#dc2626] px-4 py-3 text-sm border-l-2 border-[#dc2626]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="section-label block mb-2">First Name</label>
              <input placeholder="John" className="input-underline" {...register("firstName")} />
              {errors.firstName && <p className="text-sm text-[#dc2626] mt-1">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="section-label block mb-2">Last Name</label>
              <input placeholder="Doe" className="input-underline" {...register("lastName")} />
              {errors.lastName && <p className="text-sm text-[#dc2626] mt-1">{errors.lastName.message}</p>}
            </div>
          </div>

          <div>
            <label className="section-label block mb-2">Email</label>
            <input type="email" placeholder="you@example.com" className="input-underline" {...register("email")} />
            {errors.email && <p className="text-sm text-[#dc2626] mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="section-label block mb-2">Password</label>
            <input type="password" placeholder="At least 6 characters" className="input-underline" {...register("password")} />
            {errors.password && <p className="text-sm text-[#dc2626] mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label className="section-label block mb-2">Confirm Password</label>
            <input type="password" placeholder="Re-enter your password" className="input-underline" {...register("confirmPassword")} />
            {errors.confirmPassword && <p className="text-sm text-[#dc2626] mt-1">{errors.confirmPassword.message}</p>}
          </div>

          <button type="submit" className="btn-filled w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p className="text-center text-sm text-[#060606]/50 mt-8">
          Already have an account?{" "}
          <Link href="/login" className="text-[#25be5f] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
