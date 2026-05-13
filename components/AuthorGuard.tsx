"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

type AuthorGuardProps = {
  children: ReactNode;
};

export default function AuthorGuard({ children }: AuthorGuardProps) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkUser() {
      try {
        const res = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok || !data.user) {
          localStorage.removeItem("user");
          router.replace("/login");
          return;
        }

        if (data.user.role !== "author") {
          router.replace("/login");
          return;
        }

        localStorage.setItem("user", JSON.stringify(data.user));
        setChecking(false);
      } catch {
        localStorage.removeItem("user");
        router.replace("/login");
      }
    }

    checkUser();
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Checking access...</p>
      </div>
    );
  }

  return <>{children}</>;
}