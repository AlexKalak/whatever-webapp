import type { DexToken, DexTokensResponse, UniswapV2Dex, UniswapV3Dex } from "@/entities/dex";
import { getAddressExplorerUrl } from "@/shared/tools/tx";
import { formatDate } from "./dex-format";

type DexInfoProps = {
  chainId: number;
  address: string;
  dex?: UniswapV2Dex | UniswapV3Dex;
  tokens?: DexTokensResponse;
  isLoading: boolean;
  errorMessage?: string;
};

function shortenAddress(value: string) {
  if (value.length <= 14) return value;
  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

function TokenInfo({ chainId, fallbackAddress, token }: { chainId: number; fallbackAddress?: string; token?: DexToken }) {
  const tokenAddress = token?.address ?? fallbackAddress;
  const tokenUrl = getAddressExplorerUrl(chainId, tokenAddress);

  return (
    <span className="inline-flex items-center gap-1">
      <span className="font-medium">
        {token?.symbol || "Token"}
        {token?.decimals !== undefined ? ` (${token.decimals})` : ""}
      </span>
      {tokenAddress ? (
        tokenUrl ? (
          <a
            className="font-mono text-[11px] text-blue-600 hover:underline dark:text-blue-400"
            href={tokenUrl}
            rel="noreferrer"
            target="_blank"
            title={tokenAddress}
          >
            {shortenAddress(tokenAddress)}
          </a>
        ) : (
          <span className="font-mono text-[11px] text-zinc-500" title={tokenAddress}>
            {shortenAddress(tokenAddress)}
          </span>
        )
      ) : (
        "—"
      )}
    </span>
  );
}

export function DexInfo({ chainId, address, dex, tokens, isLoading, errorMessage }: DexInfoProps) {
  const dexUrl = getAddressExplorerUrl(chainId, address);

  return (
    <section className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-2">
          <span className="text-zinc-500">DEX</span>
          <h1 className="font-semibold tracking-tight">{dex?.dexType ?? "—"}</h1>
        </div>
        <span className="break-all font-mono text-[11px] text-zinc-500">
          {chainId}: {dexUrl ? (
            <a className="text-blue-600 hover:underline dark:text-blue-400" href={dexUrl} rel="noreferrer" target="_blank">
              {address}
            </a>
          ) : (
            address
          )}
        </span>
      </div>

      {errorMessage ? (
        <div className="mt-2 rounded-md bg-red-50 px-2 py-1 text-xs text-red-700 dark:bg-red-950 dark:text-red-200">
          {errorMessage}
        </div>
      ) : null}

      {isLoading ? (
        <p className="mt-2 text-zinc-500">Loading DEX information...</p>
      ) : dex ? (
        <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-zinc-600 dark:text-zinc-300">
          <div className="flex gap-1">
            <dt className="text-zinc-500">Chain:</dt>
            <dd className="font-medium">{dex.chainId}</dd>
          </div>
          <div className="flex gap-1">
            <dt className="text-zinc-500">Token0:</dt>
            <dd>
              <TokenInfo chainId={chainId} fallbackAddress={dex.token0Address} token={tokens?.token0} />
            </dd>
          </div>
          <div className="flex gap-1">
            <dt className="text-zinc-500">Token1:</dt>
            <dd>
              <TokenInfo chainId={chainId} fallbackAddress={dex.token1Address} token={tokens?.token1} />
            </dd>
          </div>
          <div className="flex gap-1">
            <dt className="text-zinc-500">Created:</dt>
            <dd>{formatDate(dex.createdAt)}</dd>
          </div>
          <div className="flex gap-1">
            <dt className="text-zinc-500">Updated:</dt>
            <dd>{formatDate(dex.updatedAt)}</dd>
          </div>
        </dl>
      ) : null}
    </section>
  );
}
