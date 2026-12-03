"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await authClient.signIn.email({
      email,
      password,
    });

    if (res.error) {
      setError(res.error.message || "Invalid email or password.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  function fillDemo(role: "ADMIN" | "STAFF") {
    if (role === "ADMIN") {
      setEmail("admin@apexvolt.in");
      setPassword("password123");
    } else {
      setEmail("staff@apexvolt.in");
      setPassword("password123");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#faf8f4] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#e7e0d6] bg-white p-8 shadow-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6b6359] hover:text-[#181613]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Website
        </Link>

        <div className="mt-5">
          <div className="text-xl font-bold tracking-tight">
            ApexVolt <span className="text-[#9a6e24]">BMS</span>
          </div>
          <p className="text-xs text-[#6b6359]">
            Business Operations Portal • Better Auth
          </p>
        </div>

        <h1 className="mt-6 text-lg font-semibold text-[#181613]">
          Sign in to your account
        </h1>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#4a443d] mb-1">
              Work Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@apexvolt.in"
              className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4a443d] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3.5 py-2.5 text-sm focus:border-[#9a6e24] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#141413] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#292524] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-[#e7e0d6] pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6359]">
            Demo Quick-Fill Accounts
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fillDemo("ADMIN")}
              className="rounded-lg border border-[#edd8ad] bg-[#fbf4e4] px-3 py-2 text-xs font-medium text-[#9a6e24] hover:bg-[#f6ead0]"
            >
              Fill Admin
            </button>
            <button
              type="button"
              onClick={() => fillDemo("STAFF")}
              className="rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-xs font-medium text-[#181613] hover:bg-[#f0ebe1]"
            >
              Fill Staff
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
