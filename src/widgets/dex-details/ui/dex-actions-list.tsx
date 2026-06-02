"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  dexQueries,
  getDexTokens,
  getDexActions,
  type DexToken,
  type UniswapV2Dex,
  type UniswapV3Dex,
} from "@/entities/dex";
import { tokenQueries } from "@/entities/token";
import { DexAction } from "./dex-action";

function tokenLabel(token?: DexToken) {
  return token?.symbol || token?.name || "Amount";
}

type ActionOrderBy = "time" | "amount0" | "amount1";
type ActionDirection = "asc" | "desc";

function toggledDirection(direction: ActionDirection) {
  return direction === "desc" ? "asc" : "desc";
}

type DexActionsListProps = {
  chainId: number;
  address: string;
  dex?: UniswapV2Dex | UniswapV3Dex;
  isDexLoading: boolean;
};

export function DexActionsList({ chainId, address, dex, isDexLoading }: DexActionsListProps) {
  const limit = 20;
  const [orderBy, setOrderBy] = useState<ActionOrderBy>("time");
  const [direction, setDirection] = useState<ActionDirection>("desc");
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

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

  const actionsQuery = useInfiniteQuery({
    queryKey: dex
      ? [...dexQueries.all, "actions-infinite", dex.chainId, dex.address, limit, orderBy, direction]
      : [...dexQueries.detailByAddress(chainId, address), "actions", "pending"],
    queryFn: ({ pageParam }) => {
      if (!dex) {
        throw new Error("DEX information is required to load actions.");
      }

      return getDexActions({
        chainId: dex.chainId,
        address: dex.address,
        dexType: dex.dexType,
        cursor: pageParam,
        limit,
        orderBy,
        direction,
      });
    },
    enabled: Boolean(dex),
    initialPageParam: "",
    getNextPageParam: (lastPage) => lastPage.nextCursor || undefined,
  });

  const actions = useMemo(
    () => actionsQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [actionsQuery.data?.pages],
  );
  const lastPage = actionsQuery.data?.pages.at(-1);

  const renderSortHeader = (label: string, value: ActionOrderBy) => {
    const isActive = orderBy === value;
    const arrow = isActive ? (direction === "desc" ? "↓" : "↑") : "↕";
    const toggleSort = () => {
      setOrderBy(value);
      setDirection(isActive ? toggledDirection(direction) : "desc");
    };

    return (
      <span className="inline-flex items-center gap-1">
        <button
          className="hover:text-zinc-900 dark:hover:text-zinc-100"
          onClick={toggleSort}
          type="button"
        >
          {label}
        </button>
        <button
          aria-label={`Sort ${label} ${isActive && direction === "desc" ? "ascending" : "descending"}`}
          className={`rounded px-1 hover:text-zinc-900 dark:hover:text-zinc-100 ${
            isActive ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-400"
          }`}
          onClick={toggleSort}
          type="button"
        >
          {arrow}
        </button>
      </span>
    );
  };

  useEffect(() => {
    const loadMoreElement = loadMoreRef.current;
    if (!loadMoreElement || !actionsQuery.hasNextPage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !actionsQuery.isFetchingNextPage) {
          void actionsQuery.fetchNextPage();
        }
      },
      { rootMargin: "300px" },
    );

    observer.observe(loadMoreElement);
    return () => observer.disconnect();
  }, [actionsQuery]);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white px-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      {actionsQuery.isError ? (
        <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">
          {actionsQuery.error.message}
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-separate border-spacing-y-1 text-left text-xs">
          <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
            <tr>
              <th className="py-1 px-2 font-medium">Tx</th>
              <th className="py-1 px-2 font-medium">{renderSortHeader("Block", "time")}</th>
              <th className="py-1 px-2 font-medium">
                {renderSortHeader(tokenLabel(tokensQuery.data?.token0), "amount0")}
              </th>
              <th className="py-1 px-2 font-medium">
                {renderSortHeader(tokenLabel(tokensQuery.data?.token1), "amount1")}
              </th>
              <th className="py-1 px-2 font-medium">Action</th>
              <th className="py-1 px-2 font-medium">SIM</th>
              <th className="py-1 px-2 font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {isDexLoading || actionsQuery.isLoading ? (
              <tr>
                <td className="py-2 text-center text-zinc-500" colSpan={7}>
                  Loading actions...
                </td>
              </tr>
            ) : actions.length ? (
              actions.map((action, index) => (
                <DexAction
                  key={`${action.id}-${index}`}
                  chainId={dex?.chainId}
                  dexType={dex?.dexType}
                  action={action}
                  token0={tokensQuery.data?.token0}
                  token1={tokensQuery.data?.token1}
                />
              ))
            ) : (
              <tr>
                <td className="py-2 text-center text-zinc-500" colSpan={7}>
                  No actions found for this DEX.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div ref={loadMoreRef} className="mt-6 text-center text-sm text-zinc-500">
        {actionsQuery.isFetchingNextPage ? "Loading more actions..." : null}
        {!actionsQuery.hasNextPage && actions.length ? "All actions loaded." : null}
        {actionsQuery.hasNextPage && !actionsQuery.isFetchingNextPage
          ? `Loaded ${actions.length} of ${lastPage?.total ?? 0} actions`
          : null}
      </div>
    </section>
  );
}
