import { apiGet } from "@/shared/api/http";
import type { DexListParams, DexListResponse } from "../model/types";

export const dexQueries = {
  all: ["dexes"] as const,
  list: (params: DexListParams) => [...dexQueries.all, "list", params] as const,
};

export function getDexes(params: DexListParams) {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });

  return apiGet<DexListResponse>(`/dexes?${searchParams.toString()}`);
}
