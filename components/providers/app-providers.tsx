"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getUIStrings, type UIStrings } from "@/lib/i18n/translations";
import type { LanguageCode, UserProfile } from "@/types";

interface AppContextValue {
  user: UserProfile | null;
  setUser: (u: UserProfile | null) => void;
  refreshUser: () => Promise<void>;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  strings: UIStrings;
  authLoading: boolean;
}

const AppContext = createContext<AppContextValue>({
  user: null,
  setUser: () => {},
  refreshUser: async () => {},
  language: "en",
  setLanguage: () => {},
  strings: getUIStrings("en"),
  authLoading: true,
});

export function useAppContext() {
  return useContext(AppContext);
}

export function AppProviders({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: UserProfile | null;
}) {
  const [user, setUser] = useState<UserProfile | null>(initialUser);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [language, setLanguageState] = useState<LanguageCode>(
    initialUser?.preferred_language || "en"
  );

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const saved = window.localStorage.getItem("examease_lang");
      if (saved === "en" || saved === "hi" || saved === "mr") {
        setLanguageState(saved);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    window.localStorage.setItem("examease_lang", lang);
  }, []);

  const refreshUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        if (data.user?.preferred_language) {
          setLanguageState(data.user.preferred_language);
        }
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const strings = getUIStrings(language);

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <TooltipProvider delayDuration={250}>
        <AppContext.Provider
          value={{
            user,
            setUser,
            refreshUser,
            language,
            setLanguage,
            strings,
            authLoading,
          }}
        >
          {children}
          <Toaster richColors position="top-right" />
        </AppContext.Provider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
