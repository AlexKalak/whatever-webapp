import { apiGet } from "@/shared/api/http";
import { Token } from "../model/types";
import type { TokenDto, TokenPairResponse } from "../model/types";

export const tokenQueries = {
  all: ["tokens"] as const,
  detail: (chainId: number, address: string) => [...tokenQueries.all, chainId, address] as const,
  pair: (chainId: number, token0Address?: string, token1Address?: string) =>
    [...tokenQueries.all, "pair", chainId, token0Address, token1Address] as const,
};

export async function getToken(chainId: number, address: string) {
  const response = await apiGet<TokenDto>(`/tokens/${chainId}/${encodeURIComponent(address)}`);
  return new Token(response);
}

async function getTokenOrFallback(chainId: number, address: string): Promise<Token> {
  try {
    return await getToken(chainId, address);
  } catch {
    return new Token({ chainId, address, symbol: "", name: "", decimals: 0 });
  }
}

export async function getTokenPair(
  chainId: number,
  token0Address: string,
  token1Address: string,
): Promise<TokenPairResponse> {
  const [token0, token1] = await Promise.all([
    getTokenOrFallback(chainId, token0Address),
    getTokenOrFallback(chainId, token1Address),
  ]);

  return { token0, token1 };
}
