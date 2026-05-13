"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function checkLoggedInUser() {
      try {
        const res = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const data = await res.json();

        if (data.user?.role === "author") {
          router.replace("/dashboard");
          return;
        }

        if (data.user?.role === "reader") {
          router.replace("/");
          return;
        }

        setChecking(false);
      } catch {
        setChecking(false);
      }
    }

    checkLoggedInUser();
  }, [router]);

  async function handleSubmit(e: { preventDefault: () => void }) {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setMessage("Email and password are required");
      return;
    }

    try {
      setLoading(true);
      setMessage("Logging in...");

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Login failed");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data.user));

      setMessage("Login successful");

      if (data.user.role === "author") {
        router.replace("/dashboard");
      } else {
        router.replace("/");
      }

      router.refresh();
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong while logging in");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-gray-600">Checking login...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-6xl items-center justify-center px-6 py-10">
      <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>

          <p className="mt-2 text-sm text-gray-600">
            Login to continue to your blog account.
          </p>
        </div>

        {message && (
          <p className="mb-5 rounded-lg bg-gray-100 p-3 text-sm text-gray-700">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email
            </label>

            <input
              className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Password
            </label>

            <input
              className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          Do not have an account?{" "}
          <Link href="/register" className="font-medium text-blue-600">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}