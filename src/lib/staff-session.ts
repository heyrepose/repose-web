"use client";

import { create } from "zustand";

export type StaffProfile = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  roleName: string;
  isSuperAdmin: boolean;
  permissions: string[];
  mustChangePassword: boolean;
};

type State = {
  /** In memory only; restored from an httpOnly cookie on page load. */
  accessToken: string | null;
  staff: StaffProfile | null;
  setSession: (session: { accessToken: string; staff: StaffProfile }) => void;
  clear: () => void;
};

/** The employee sign-in, kept apart from the shop's buyer/seller session. */
export const useStaffSession = create<State>()((set) => ({
  accessToken: null,
  staff: null,
  setSession: ({ accessToken, staff }) => set({ accessToken, staff }),
  clear: () => set({ accessToken: null, staff: null }),
}));
