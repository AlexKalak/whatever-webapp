import type { Token, TokenPairResponse } from "@/entities/token";
import { requireNumber, requireString } from "@/shared/dto";

export type DexDto = {
  id: string;
  dexType: string;
  chainId: number;
  address: string;
  createdAt: string;
  updatedAt: string;
};

export class Dex {
  id: string;
  dexType: string;
  chainId: number;
  address: string;
  createdAt: string;
  updatedAt: string;

  constructor(dto: DexDto) {
    validateDexDto("DexDto", dto);
    this.id = dto.id;
    this.dexType = dto.dexType;
    this.chainId = dto.chainId;
    this.address = dto.address;
    this.createdAt = dto.createdAt;
    this.updatedAt = dto.updatedAt;
  }
}

export type UniswapV2DexDto = DexDto & {
  token0Address: string;
  token1Address: string;
  token0Amount: string;
  token1Amount: string;
  feeTier: number;
  exchangeName: string;
};

export type UniswapV3DexDto = DexDto & {
  token0Address: string;
  token1Address: string;
  feeTier: number;
  sqrtPriceX96: string;
  liquidity: string;
  tick: number;
  tickSpacing: number;
};

function validateDexDto(dtoName: string, dto: DexDto) {
  requireString(dtoName, "id", dto.id);
  requireString(dtoName, "dexType", dto.dexType);
  requireNumber(dtoName, "chainId", dto.chainId);
  requireString(dtoName, "address", dto.address);
  requireString(dtoName, "createdAt", dto.createdAt);
  requireString(dtoName, "updatedAt", dto.updatedAt);
}

export class UniswapV2Dex extends Dex {
  token0Address: string;
  token1Address: string;
  token0Amount: string;
  token1Amount: string;
  feeTier: number;
  exchangeName: string;

  constructor(dto: UniswapV2DexDto) {
    super(dto);
    this.token0Address = requireString("UniswapV2DexDto", "token0Address", dto.token0Address);
    this.token1Address = requireString("UniswapV2DexDto", "token1Address", dto.token1Address);
    this.token0Amount = requireString("UniswapV2DexDto", "token0Amount", dto.token0Amount);
    this.token1Amount = requireString("UniswapV2DexDto", "token1Amount", dto.token1Amount);
    this.feeTier = requireNumber("UniswapV2DexDto", "feeTier", dto.feeTier);
    this.exchangeName = requireString("UniswapV2DexDto", "exchangeName", dto.exchangeName);
  }
}

export class UniswapV3Dex extends Dex {
  token0Address: string;
  token1Address: string;
  feeTier: number;
  sqrtPriceX96: string;
  liquidity: string;
  tick: number;
  tickSpacing: number;

  constructor(dto: UniswapV3DexDto) {
    super(dto);
    this.token0Address = requireString("UniswapV3DexDto", "token0Address", dto.token0Address);
    this.token1Address = requireString("UniswapV3DexDto", "token1Address", dto.token1Address);
    this.feeTier = requireNumber("UniswapV3DexDto", "feeTier", dto.feeTier);
    this.sqrtPriceX96 = requireString("UniswapV3DexDto", "sqrtPriceX96", dto.sqrtPriceX96);
    this.liquidity = requireString("UniswapV3DexDto", "liquidity", dto.liquidity);
    this.tick = requireNumber("UniswapV3DexDto", "tick", dto.tick);
    this.tickSpacing = requireNumber("UniswapV3DexDto", "tickSpacing", dto.tickSpacing);
  }
}

export type DexListParams = {
  page: number;
  limit: number;
};

export type DexListResponse<TDex extends Dex = Dex> = {
  items: TDex[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type DexActionMetadata = Record<string, unknown>;

export type DexActionBase = {
  id: string;
  chainId: number;
  dexAddress: string;
  actionType: "swap" | "mint" | "burn" | string;
  blockNumber: number;
  indexInBlock: number;
  indexInTx: number;
  poolAddress: string;
  txHash: string;
  amount0: string | number;
  amount1: string | number;
  metadata: DexActionMetadata;
  seenInMempool?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DexActionUniswapV2 = DexActionBase;

export type DexActionUniswapV3 = DexActionBase;

export type DexAction = DexActionUniswapV2 | DexActionUniswapV3;

export type DexToken = Token;

export type DexTokensResponse = TokenPairResponse;

export type DexActionListParams = {
  chainId: number;
  address: string;
  dexType?: string;
  page?: number;
  cursor?: string;
  limit: number;
  orderBy?: "time" | "amount0" | "amount1";
  direction?: "asc" | "desc";
};

export type DexActionListResponse = {
  items: DexAction[];
  page?: number;
  limit: number;
  total: number;
  totalPages?: number;
  nextCursor?: string;
  hasMore?: boolean;
  orderBy?: string;
  direction?: string;
};
