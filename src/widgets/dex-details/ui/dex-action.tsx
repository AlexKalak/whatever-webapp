import type { DexAction as DexActionType, DexToken } from "@/entities/dex";
import { getTxExplorerUrl } from "@/shared/tools/tx";
import {
  formatDate,
  formatTokenAmount,
  formatValue,
  getDexActionType,
  token0Amount,
  token1Amount,
} from "./dex-format";

function shortenHash(value: string) {
  if (value.length <= 14) return value;
  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

function actionTxHash(action: DexActionType) {
  return action.txHash;
}

function actionHash(action: DexActionType) {
  return shortenHash(actionTxHash(action) ?? action.id);
}

function blockWithIndex(action: DexActionType) {
  const blockNumber = formatValue(action.blockNumber);
  const indexInBlock = formatValue(action.indexInBlock);
  const indexInTx = formatValue(action.indexInTx);

  if (indexInBlock === "—" && indexInTx === "—") return blockNumber;
  return `${blockNumber} (${indexInBlock}/${indexInTx})`;
}

function actionRowClass(actionType: string) {
  switch (actionType) {
    case "buy":
      return "bg-green-50/70 hover:bg-green-100/70 dark:bg-green-950/20 dark:hover:bg-green-950/30";
    case "sell":
      return "bg-red-50/70 hover:bg-red-100/70 dark:bg-red-950/20 dark:hover:bg-red-950/30";
    case "add":
    case "mint":
      return "bg-blue-50/70 hover:bg-blue-100/70 dark:bg-blue-950/20 dark:hover:bg-blue-950/30";
    case "burn":
      return "bg-purple-50/70 hover:bg-purple-100/70 dark:bg-purple-950/20 dark:hover:bg-purple-950/30";
    default:
      return "hover:bg-zinc-50 dark:hover:bg-zinc-900/50";
  }
}

type DexActionProps = {
  chainId?: number;
  dexType?: string;
  action: DexActionType;
  token0?: DexToken;
  token1?: DexToken;
};

export function DexAction({ chainId, dexType, action, token0, token1 }: DexActionProps) {
  const actionType = getDexActionType(dexType, action);
  const txHash = actionTxHash(action);
  const txUrl = getTxExplorerUrl(chainId, txHash);

  return (
    <tr className={`border-b border-zinc-100 dark:border-zinc-900 ${actionRowClass(actionType)}`}>
      <td className="py-1 px-2 font-mono text-xs" title={txHash ?? action.id}>
        {txUrl ? (
          <a
            className="text-blue-600 hover:underline dark:text-blue-400"
            href={txUrl}
            rel="noreferrer"
            target="_blank"
          >
            {actionHash(action)}
          </a>
        ) : (
          actionHash(action)
        )}
      </td>
      <td className="py-1 px-2">{blockWithIndex(action)}</td>
      <td className="py-1 px-2">{formatTokenAmount(token0Amount(action), token0?.decimals)}</td>
      <td className="py-1 px-2">{formatTokenAmount(token1Amount(action), token1?.decimals)}</td>
      <td className="py-1 px-2 capitalize">{actionType}</td>
      <td className="py-1 px-2" title={action.seenInMempool ? "Seen in mempool" : "Not seen in mempool"}>
        {action.seenInMempool ? "✅" : "❌"}
      </td>
      <td className="py-1 pr-4 text-zinc-500">{formatDate(action.createdAt)}</td>
    </tr>
  );
}
