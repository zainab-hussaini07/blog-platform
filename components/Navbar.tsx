"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type User = {
  id: string;
  name: string;
  email: string;
  role: "reader" | "author";
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);

  async function getUser() {
    try {
      const res = await fetch("/api/auth/me", {
        cache: "no-store",
      });

      const data = await res.json();

      if (data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      cache: "no-store",
    });

    localStorage.removeItem("user");
    setUser(null);

    router.replace("/login");
    router.refresh();
  }

  useEffect(() => {
    getUser();
  }, [pathname]);

  return (
    <nav className="w-full border-b bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold">
          Blog Platform
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>

          {user?.role === "author" && (
            <>
              <Link href="/dashboard" className="hover:text-blue-600">
                Dashboard
              </Link>

              <Link href="/editor/new" className="hover:text-blue-600">
                Create Post
              </Link>
            </>
          )}

          {!user ? (
  <>
    {pathname !== "/login" && (
      <Link href="/login" className="hover:text-blue-600">
        Login
      </Link>
    )}

    {pathname !== "/register" && (
      <Link
        href="/register"
        className="rounded-md bg-blue-600 px-4 py-2 text-white"
      >
        Register
      </Link>
    )}
  </>
) : (
            <>
              <span className="text-sm text-gray-600">
                {user.name} ({user.role})
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md bg-red-500 px-4 py-2 text-white"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}