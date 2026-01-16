import { create } from "zustand";

export const useUserRoleStore = create((set) => ({
    userRole: null,
    setUserRole: (role) => set({ userRole: role }),
    clearUserRole: () => set({ userRole: null }),
}));
