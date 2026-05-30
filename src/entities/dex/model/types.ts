export type Dex = {
  id: string;
  dexType: string;
  chainId: number;
  address: string;
  createdAt: string;
  updatedAt: string;
};

export type DexListParams = {
  page: number;
  limit: number;
};

export type DexListResponse = {
  items: Dex[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
