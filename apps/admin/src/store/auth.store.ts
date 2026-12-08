import { create } from "zustand";
import type { User } from "../types/auth.types";

interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;

  setAuth: (token: string, user?: User) => void;
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem("rapidresq_token"),
  user: null,
  isLoading: true,

  setAuth: (token, user) => {
    localStorage.setItem("rapidresq_token", token);

    set({
      token,
      user: user ?? null,
      isLoading: false,
    });
  },

  setUser: (user) => {
    set({
      user,
      isLoading: false,
    });
  },

  setLoading: (loading) => {
    set({
      isLoading: loading,
    });
  },

  logout: () => {
    localStorage.removeItem("rapidresq_token");

    set({
      token: null,
      user: null,
      isLoading: false,
    });
  },
}));