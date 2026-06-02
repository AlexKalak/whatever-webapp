const TX_EXPLORER_BASE_URLS: Record<number, string> = {
  1: "https://etherscan.io",
  56: "https://bscscan.com",
  137: "https://polygonscan.com",
  42161: "https://arbiscan.io",
  10: "https://optimistic.etherscan.io",
  8453: "https://basescan.org",
  43114: "https://snowtrace.io",
  250: "https://ftmscan.com",
  11155111: "https://sepolia.etherscan.io",
  97: "https://testnet.bscscan.com",
};

function getExplorerBaseUrl(chainId: number | undefined) {
  if (!chainId) return null;
  return TX_EXPLORER_BASE_URLS[chainId] ?? null;
}

export function getTxExplorerUrl(chainId: number | undefined, txHash: string | undefined) {
  const baseUrl = getExplorerBaseUrl(chainId);
  if (!baseUrl || !txHash) return null;

  return `${baseUrl}/tx/${txHash}`;
}

export function getAddressExplorerUrl(chainId: number | undefined, address: string | undefined) {
  const baseUrl = getExplorerBaseUrl(chainId);
  if (!baseUrl || !address) return null;

  return `${baseUrl}/address/${address}`;
}
