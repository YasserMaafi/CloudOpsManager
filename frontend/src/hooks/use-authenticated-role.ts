<<<<<<< HEAD
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface Profile {
  id: string;
  email: string;
  role: "ADMIN" | "DEVOPS" | "VIEWER";
}

export function useAuthenticatedRole() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<Profile>("/auth/me")
      .then(setProfile)
      .finally(() => setLoading(false));
  }, []);

  return { profile, loading, canManage: profile?.role === "ADMIN" };
}
=======
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface Profile {
  id: string;
  email: string;
  role: "ADMIN" | "DEVOPS" | "VIEWER";
}

export function useAuthenticatedRole() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<Profile>("/auth/me")
      .then(setProfile)
      .finally(() => setLoading(false));
  }, []);

  return { profile, loading, canManage: profile?.role === "ADMIN" };
}
>>>>>>> origin/main
