import { getTokenPair } from "@/entities/token";
import { apiGet } from "@/shared/api/http";
import { Dex, UniswapV2Dex, UniswapV3Dex } from "../model/types";
import type {
  DexDto,
  DexListParams,
  DexListResponse,
  DexActionListParams,
  DexActionListResponse,
  DexTokensResponse,
  UniswapV2DexDto,
  UniswapV3DexDto,
} from "../model/types";

export const dexQueries = {
  all: ["dexes"] as const,
  list: (params: DexListParams) => [...dexQueries.all, "list", params] as const,
  detail: (id: string) => [...dexQueries.all, "detail", id] as const,
  detailByAddress: (chainId: number, address: string) =>
    [...dexQueries.all, "detail", chainId, address] as const,
  actions: (params: DexActionListParams) =>
    [...dexQueries.all, "actions", params.chainId, params.address, params] as const,
};

function dexTypePath(dexType?: string) {
  const normalizedDexType = dexType?.toLowerCase();
  if (normalizedDexType === "uniswapv2") return "uniswap-v2";
  if (normalizedDexType === "uniswapv3") return "uniswap-v3";
  return null;
}

function dexListSearchParams(params: DexListParams) {
  return new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });
}

export function getDexes(params: DexListParams) {
  return apiGet<DexListResponse>(`/dexes?${dexListSearchParams(params).toString()}`);
}

export async function getUniswapV2Dexes(params: DexListParams) {
  const response = await apiGet<DexListResponse<UniswapV2DexDto>>(
    `/dexes/uniswap-v2?${dexListSearchParams(params).toString()}`,
  );

  return { ...response, items: response.items.map((item) => new UniswapV2Dex(item)) };
}

export async function getUniswapV3Dexes(params: DexListParams) {
  const response = await apiGet<DexListResponse<UniswapV3DexDto>>(
    `/dexes/uniswap-v3?${dexListSearchParams(params).toString()}`,
  );

  return { ...response, items: response.items.map((item) => new UniswapV3Dex(item)) };
}

export function getDex(id: string) {
  return apiGet<Dex>(`/dexes/${id}`);
}

export async function getDexByChainIdAndAddress(chainId: number, address: string) {
  const response = await apiGet<DexDto | UniswapV2DexDto | UniswapV3DexDto>(
    `/dexes/chain/${chainId}/address/${encodeURIComponent(address)}`,
  );

  if (response.dexType === "uniswapv2") return new UniswapV2Dex(response as UniswapV2DexDto);
  if (response.dexType === "uniswapv3") return new UniswapV3Dex(response as UniswapV3DexDto);

  throw new Error(`Unsupported DEX type: ${response.dexType}`);
}

export async function getUniswapV2DexByChainIdAndAddress(chainId: number, address: string) {
  const response = await apiGet<UniswapV2DexDto>(
    `/dexes/uniswap-v2/chain/${chainId}/address/${encodeURIComponent(address)}`,
  );

  return new UniswapV2Dex(response);
}

export async function getUniswapV3DexByChainIdAndAddress(chainId: number, address: string) {
  const response = await apiGet<UniswapV3DexDto>(
    `/dexes/uniswap-v3/chain/${chainId}/address/${encodeURIComponent(address)}`,
  );
  return new UniswapV3Dex(response);
}

type DexWithTokenAddresses = Dex & {
  token0Address?: string;
  token1Address?: string;
};

export async function getDexTokens(dex: DexWithTokenAddresses): Promise<DexTokensResponse> {
  if (!dex.token0Address || !dex.token1Address) {
    throw new Error("DEX token addresses are not loaded.");
  }

  return getTokenPair(dex.chainId, dex.token0Address, dex.token1Address);
}

export async function getDexActions(params: DexActionListParams) {
  const searchParams = new URLSearchParams({
    limit: String(params.limit),
  });
  if (params.orderBy) searchParams.set("orderBy", params.orderBy);
  if (params.direction) searchParams.set("direction", params.direction);

  if (params.cursor !== undefined) {
    searchParams.set("pagination", "cursor");
    if (params.cursor) searchParams.set("cursor", params.cursor);
  } else {
    searchParams.set("page", String(params.page ?? 1));
  }

  const path = dexTypePath(params.dexType);

  return apiGet<DexActionListResponse>(
    `/dex-actions${path ? `/${path}` : ""}/chain/${params.chainId}/dex/${encodeURIComponent(
      params.address,
    )}?${searchParams.toString()}`,
  );
}
