"use client";
import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hook/useAuth";
import { ACCESS_COOKIE } from "@/lib/services/apiclient";
import Cookies from "js-cookie";

function Guard({
  allowedRoles,
  redirectTo,
  children,
}: {
  allowedRoles?: string[];
  redirectTo: string;
  children: ReactNode;
}) {
  const { loggedInUser, getLoggedInUser } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!Cookies.get(ACCESS_COOKIE)) {
      router.replace("/login");
      return;
    }
    if (loggedInUser) {
      return;
    }
    let cancelled = false;
    const run = async () => {
      try {
        await getLoggedInUser();
      } catch {
        if (!cancelled) router.replace("/login");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [loggedInUser, getLoggedInUser, router]);

  useEffect(() => {
    if (loggedInUser && allowedRoles && !allowedRoles.includes(loggedInUser.role)) {
      router.replace(redirectTo);
    }
  }, [loggedInUser, allowedRoles, redirectTo, router]);

  if (loading && !loggedInUser) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!loggedInUser) {
    return null;
  }

  return <>{children}</>;
}

export default function RequireAuth({
  allowedRoles,
  redirectTo = "/login",
  children,
}: {
  allowedRoles?: string[];
  redirectTo?: string;
  children: ReactNode;
}) {
  return (
    <Guard allowedRoles={allowedRoles} redirectTo={redirectTo}>
      {children}
    </Guard>
  );
}