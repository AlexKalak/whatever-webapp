import { requireNumber, requireString } from "@/shared/dto";

export type TokenDto = {
  chainId: number;
  address: string;
  symbol: string;
  name: string;
  decimals: number;
};

export class Token implements TokenDto {
  chainId: number;
  address: string;
  symbol: string;
  name: string;
  decimals: number;

  constructor(dto: TokenDto) {
    this.chainId = requireNumber("TokenDto", "chainId", dto.chainId);
    this.address = requireString("TokenDto", "address", dto.address);
    this.symbol = requireString("TokenDto", "symbol", dto.symbol, { allowEmpty: true });
    this.name = requireString("TokenDto", "name", dto.name, { allowEmpty: true });
    this.decimals = requireNumber("TokenDto", "decimals", dto.decimals);
  }
}

export type TokenPairResponse = {
  token0: Token;
  token1: Token;
};

export type TokenPairDto = {
  token0: TokenDto;
  token1: TokenDto;
};
