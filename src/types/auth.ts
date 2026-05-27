export interface TokensResponse {
  accessToken: string;
  refreshToken: string;
}

export interface AuthPayload {
  email: string;
  password: string;
}
