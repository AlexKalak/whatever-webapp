"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { dexQueries, getDexByChainIdAndAddress, getDexTokens } from "@/entities/dex";
import { tokenQueries } from "@/entities/token";
import { DexInfo } from "./dex-info";
import { DexActionsList } from "./dex-actions-list";

export function DexDetails({ chainId, address }: { chainId: number; address: string }) {
  const dexQuery = useQuery({
    queryKey: dexQueries.detailByAddress(chainId, address),
    queryFn: () => getDexByChainIdAndAddress(chainId, address),
  });

  const dex = dexQuery.data;
  const tokensQuery = useQuery({
    queryKey: tokenQueries.pair(chainId, dex?.token0Address, dex?.token1Address),
    queryFn: () => {
      if (!dex) {
        throw new Error("DEX information is required to load tokens.");
      }
      return getDexTokens(dex);
    },
    enabled: Boolean(dex?.token0Address && dex?.token1Address),
    retry: false,
  });

  return (
    <div className="space-y-6">
      <Link className="text-sm text-blue-600 hover:underline dark:text-blue-400" href="/">
        ← Back to DEXes
      </Link>

      <DexInfo
        chainId={chainId}
        address={address}
        dex={dex}
        tokens={tokensQuery.data}
        isLoading={dexQuery.isLoading}
        errorMessage={dexQuery.isError ? dexQuery.error.message : undefined}
      />

      <DexActionsList
        chainId={chainId}
        address={address}
        dex={dex}
        isDexLoading={dexQuery.isLoading}
      />
    </div>
  );
}
