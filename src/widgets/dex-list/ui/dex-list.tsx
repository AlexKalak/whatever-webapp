"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { dexQueries, getDexes } from "@/entities/dex";
import { useDexPaginationStore } from "@/features/dex-pagination";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function DexList() {
  const { page, limit, setPage, setLimit } = useDexPaginationStore();

  const { data, isLoading, isFetching, isError, error } = useQuery({
    queryKey: dexQueries.list({ page, limit }),
    queryFn: () => getDexes({ page, limit }),
  });

  const totalPages = Math.max(1, data?.totalPages ?? 1);
  const canGoPrev = page > 1;
  const canGoNext = page < totalPages;

  return (
    <section className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">All DEXes</h1>
          <p className="mt-1 text-sm text-zinc-500">Paginated from backend /dexes.</p>
        </div>

        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          Per page
          <select
            className="rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
            value={limit}
            onChange={(event) => setLimit(Number(event.target.value))}
          >
            {[5, 10, 20, 50].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isError ? (
        <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">
          {error.message}
        </div>
      ) : null}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
            <tr>
              <th className="py-3 pr-4 font-medium">Type</th>
              <th className="py-3 pr-4 font-medium">Chain</th>
              <th className="py-3 pr-4 font-medium">Address</th>
              <th className="py-3 pr-4 font-medium">Created</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td className="py-8 text-center text-zinc-500" colSpan={4}>
                  Loading DEXes...
                </td>
              </tr>
            ) : data?.items.length ? (
              data.items.map((dex) => (
                <tr key={dex.id} className="border-b border-zinc-100 dark:border-zinc-900">
                  <td className="py-4 pr-4 font-medium">
                    <Link
                      className="text-blue-600 hover:underline dark:text-blue-400"
                      href={`/dexes/${dex.chainId}/${encodeURIComponent(dex.address)}`}
                    >
                      {dex.dexType}
                    </Link>
                  </td>
                  <td className="py-4 pr-4">{dex.chainId}</td>
                  <td className="py-4 pr-4 font-mono text-xs">{dex.address}</td>
                  <td className="py-4 pr-4 text-zinc-500">{formatDate(dex.createdAt)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="py-8 text-center text-zinc-500" colSpan={4}>
                  No DEXes found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-500">
          Page {data?.page ?? page} of {totalPages} · {data?.total ?? 0} total
          {isFetching && !isLoading ? " · Refreshing" : ""}
        </p>
        <div className="flex gap-2">
          <button
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700"
            disabled={!canGoPrev || isLoading}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <button
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700"
            disabled={!canGoNext || isLoading}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
