"use client";

import { createContext, useContext } from "react";

import type { SessionUser } from "@/lib/auth/session";

const CurrentUserContext = createContext<SessionUser | null>(null);

export function CurrentUserProvider({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  return (
    <CurrentUserContext.Provider value={user}>
      {children}
    </CurrentUserContext.Provider>
  );
}

export function useCurrentUser(): SessionUser | null {
  return useContext(CurrentUserContext);
}
