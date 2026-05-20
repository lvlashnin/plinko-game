export const API_BASE_URL = "";
export const ACCESS_TOKEN_KEY = "accessToken";
export const REFRESH_TOKEN_KEY = "refreshToken";
export const LOGIN_PATH = "/login";
export const REGISTER_PATH = "/register";
export const GAME_PATH = "/game";
export const REFRESH_ENDPOINT = "/api/v1/auth/refresh";
export const LOGIN_ENDPOINT = "/api/v1/auth/login";
export const REGISTER_ENDPOINT = "/api/v1/auth/register";

export const ERROR_MESSAGES = {
  EMAIL_REQUIRED: "Email is required",
  PASSWORD_REQUIRED: "Password is required",
  LOGIN_FAILED: "Login failed. Please check your credentials.",
  REGISTER_FAILED: "Registration failed. Please try again.",
  GENERIC_ERROR: "Something went wrong. Please try again.",
};

export const UI_STRINGS = {
  PLINKO: "Plinko",
  WELCOME_BACK: "Welcome back!",
  CREATE_ACCOUNT_SUB: "Join the game today",
  EMAIL_LABEL: "Email",
  PASSWORD_LABEL: "Password",
  SIGN_IN: "Sign In",
  SIGN_UP: "Sign Up",
  SIGNING_IN: "Signing In...",
  CREATING_ACCOUNT: "Creating account...",
  NO_ACCOUNT: "Don't have an account?",
  HAS_ACCOUNT: "Already have an account?",
};
