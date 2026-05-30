"use client";

import { create } from "zustand";

type DexPaginationState = {
  page: number;
  limit: number;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
};

export const useDexPaginationStore = create<DexPaginationState>((set) => ({
  page: 1,
  limit: 10,
  setPage: (page) => set({ page: Math.max(1, page) }),
  setLimit: (limit) => set({ limit, page: 1 }),
}));
