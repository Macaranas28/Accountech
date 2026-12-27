'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  avatarUrl?: string;
  academicYear?: string;
  school?: string;
  preferredLanguage?: 'en' | 'fil' | 'bilingual';
  dailyStudyMinutes?: number;
  weeklyGoalMinutes?: number;
  gamificationEnabled?: boolean;
  targetExamDate?: string | null;
  hasCompletedOnboarding?: boolean;
  xp: number;
  streakDays: number;
  longestStreak?: number;
}

export interface SystemStatus {
  mongoConfigured: boolean;
  aiConfigured: boolean;
  aiModel: string | null;
  embeddingModel: string | null;
  storageProvider: string;
  maxUploadSizeMB: number;
}

interface AppContextValue {
  user: AuthUser | null;
  system: SystemStatus;
  loading: boolean;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
}

const defaultSystem: SystemStatus = {
  mongoConfigured: false,
  aiConfigured: false,
  aiModel: null,
  embeddingModel: null,
  storageProvider: 'local',
  maxUploadSizeMB: 15,
};

const AppContext = createContext<AppContextValue>({
  user: null,
  system: defaultSystem,
  loading: true,
  refreshUser: async () => {},
  setUser: () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [system, setSystem] = useState<SystemStatus>(defaultSystem);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { user: AuthUser | null; system?: SystemStatus };
        setUser(data.user ?? null);
        if (data.system) setSystem(data.system);
      }
    } catch {
      // ignore network failure
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  return (
    <AppContext.Provider value={{ user, system, loading, refreshUser, setUser }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
