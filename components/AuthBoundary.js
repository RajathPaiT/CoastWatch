"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CoastWatchProvider } from "../context/CoastWatchContext";
import { useAuth } from "../context/AuthContext";
import ChatWidget from "./ChatWidget";
import Navbar from "./Navbar";

function AuthLoading() {
  return (
    <main className="auth-loading" role="status">
      Checking your sign-in...
    </main>
  );
}

export default function AuthBoundary({ children }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isSignInPage = pathname === "/";

  useEffect(() => {
    if (loading) return;

    if (user && isSignInPage) {
      router.replace("/dashboard");
    } else if (!user && !isSignInPage) {
      router.replace("/");
    }
  }, [isSignInPage, loading, router, user]);

  if (loading || (user && isSignInPage) || (!user && !isSignInPage)) {
    return <AuthLoading />;
  }

  if (!user) return children;

  return (
    <CoastWatchProvider>
      <Navbar />
      {children}
      <ChatWidget />
    </CoastWatchProvider>
  );
}
