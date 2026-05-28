import { GameMode, RiskLevel } from "@/types/game";

export const API_BASE_URL = "";
export const ACCESS_TOKEN_KEY = "accessToken";
export const REFRESH_TOKEN_KEY = "refreshToken";

export const LOGIN_PATH = "/login";
export const REGISTER_PATH = "/register";
export { GAME_PATH, HISTORY_PATH, PROGRESS_PATH, PROFILE_PATH } from "@/lib/constants/routes";

export const REFRESH_ENDPOINT = "/api/v1/auth/refresh";
export const LOGIN_ENDPOINT = "/api/v1/auth/login";
export const REGISTER_ENDPOINT = "/api/v1/auth/register";
export const USER_ME_ENDPOINT = "/api/v1/users/me";
export const BETS_ENDPOINT = "/api/v1/bets";
export const GAME_CONFIG_ENDPOINT = "/api/v1/game/config";
export const PROGRESSION_ME_ENDPOINT = "/api/v1/progression/me";
export const DAILY_CLAIM_ENDPOINT = "/api/v1/progression/daily/claim";
export const MISSION_CLAIM_ENDPOINT = (id: string) =>
  `/api/v1/progression/missions/${id}/claim`;
export const PROFILE_ME_ENDPOINT = "/api/v1/profile/me";

export const ERROR_MESSAGES = {
  EMAIL_REQUIRED: "Email is required",
  PASSWORD_REQUIRED: "Password is required",
  LOGIN_FAILED: "Login failed. Please check your credentials.",
  REGISTER_FAILED: "Registration failed. Please try again.",
  GENERIC_ERROR: "Something went wrong. Please try again.",
  INVALID_BET_AMOUNT: "Bet amount must be greater than 0",
  INSUFFICIENT_BALANCE: "Insufficient balance",
  FAILED_PLACE_BET: "Failed to place bet",
  INVALID_BET_LIMITS: "Bet amount must be between dynamic limits",
  REQUEST_FAILED: "Request failed with status",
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
  TERMS_PRIVACY: "By continuing, you agree to our Terms and Privacy Policy",
  BALANCE: "Balance",
  HISTORY: "History:",
  NO_RECENT_BETS: "No recent bets",
  MANUAL: "Manual",
  AUTO: "Auto",
  BET_AMOUNT: "Bet Amount",
  RISK: "Risk",
  ROWS: "Rows",
  NUMBER_OF_BETS: "Number of Bets",
  STOP_ON_PROFIT: "Stop on Profit",
  STOP_ON_LOSS: "Stop on Loss",
  START_AUTO: "Start Auto",
  STOP_AUTO: "Stop Auto",
  DROPPING: "Dropping...",
  BET: "Bet",
  INFINITE_BET_PLACEHOLDER: "Infinite (0)",
  PLAYING: "Playing...",
  // GameBoard header
  BET_HISTORY: "Bet History",
  LOGOUT: "Logout",
  // SettingsModal
  SETTINGS: "Settings",
  SOUND_EFFECTS: "Sound Effects",
  ANIMATIONS: "Animations",
  VERSION: "1.0.0",
  DEMO_MODE: "Demo (Mock API)",
  // HistoryHeader
  BACK_TO_GAME: "Back to Game",
  // HistoryFilters
  RISK_LEVEL: "Risk Level",
  ROWS_PINS: "Rows / Pins",
  ALL_RISKS: "All Risks",
  LOW_RISK: "Low Risk",
  MEDIUM_RISK: "Medium Risk",
  HIGH_RISK: "High Risk",
  ALL_ROWS: "All Rows",
  // HistoryItem column headers
  COL_TIME: "Time",
  COL_BET_SETTINGS: "Settings",
  COL_MULTIPLIER: "Multiplier",
  COL_PAYOUT: "Payout",
  COL_PROFIT: "Profit",
  COL_BALANCE_AFTER: "Balance After",
};

// Betting Configuration Boundaries
export const AUTO_BET_INTERVAL_MS = 350;
export const ROUND_DECIMALS = 2;
export const MIN_ROWS = 8;
export const MAX_ROWS = 16;
export const BET_ADJUST_HALF = 0.5;
export const BET_ADJUST_DOUBLE = 2;
export const BET_ADJUST_MAX = -1;

export const RISK_LEVELS: RiskLevel[] = ["low", "medium", "high"];

// Canvas Physics & Configuration Constants
export const CANVAS_CONFIG = {
  VIRTUAL_WIDTH: 800,
  VIRTUAL_HEIGHT: 650,
  PEG_RADIUS: 4,
  BALL_RADIUS: 6.5,
  BASE_BOUNCE_DURATION: 140,
  SPAWN_DURATION: 180,
  BUCKET_DURATION: 240,
  FLASH_DURATION: 200,
  PARTICLE_COUNT: 12,
  GRAVITY_PARTICLE: 0.15,
};

// Canvas Theme & Hex Colors
export const COLORS = {
  RED: "#ef4444",
  ORANGE: "#f97316",
  YELLOW: "#eab308",
  GREEN: "#22c55e",
  EMERALD: "#10b981",
  MINT: "#34d399",
  GRAY_PEG: "#4b5563",
  WHITE: "#ffffff",
  DARK_GREEN: "#15803d",
  RED_GLOW: "rgba(239, 68, 68, 0.4)",
  YELLOW_GLOW: "rgba(234, 179, 8, 0.4)",
  EMERALD_GLOW: "rgba(16, 185, 129, 0.4)",
};

// Plinko Game Multiplier Database
export const MULTIPLIERS: Record<RiskLevel, Record<number, number[]>> = {
  low: {
    8: [5.6, 1.6, 1.1, 1.0, 0.5, 1.0, 1.1, 1.6, 5.6],
    9: [5.6, 2.0, 1.6, 1.0, 0.7, 0.7, 1.0, 1.6, 2.0, 5.6],
    10: [8.9, 3.0, 1.4, 1.1, 1.0, 0.5, 1.0, 1.1, 1.4, 3.0, 8.9],
    11: [8.9, 3.0, 1.7, 1.4, 1.0, 0.7, 0.7, 1.0, 1.4, 1.7, 3.0, 8.9],
    12: [10, 4.0, 2.0, 1.6, 1.1, 1.0, 0.5, 1.0, 1.1, 1.6, 2.0, 4.0, 10],
    13: [10, 4.0, 3.0, 2.0, 1.4, 1.0, 0.7, 0.7, 1.4, 2.0, 3.0, 4.0, 10],
    14: [12, 5.2, 3.0, 2.0, 1.6, 1.0, 0.6, 0.6, 1.0, 1.6, 2.0, 3.0, 5.2, 12],
    15: [12, 5.2, 4.0, 3.0, 2.0, 1.1, 0.7, 0.7, 1.1, 2.0, 3.0, 4.0, 5.2, 12],
    16: [16, 9.0, 2.0, 1.4, 1.2, 1.1, 1.0, 0.5, 1.0, 1.1, 1.2, 1.4, 2.0, 9.0, 16],
  },
  medium: {
    8: [13, 3.0, 1.3, 0.7, 0.4, 0.7, 1.3, 3.0, 13],
    9: [18, 4.0, 1.7, 0.9, 0.5, 0.5, 0.9, 1.7, 4.0, 18],
    10: [22, 5.0, 2.0, 1.4, 0.6, 0.4, 0.6, 1.4, 2.0, 5.0, 22],
    11: [24, 6.0, 3.0, 1.8, 0.7, 0.5, 0.5, 0.7, 1.8, 3.0, 6.0, 24],
    12: [33, 11, 4.0, 2.0, 1.1, 0.6, 0.3, 0.6, 1.1, 2.0, 4.0, 11, 33],
    13: [43, 13, 6.0, 3.0, 1.3, 0.7, 0.4, 0.4, 0.7, 1.3, 3.0, 6.0, 13, 43],
    14: [58, 15, 7.0, 4.0, 1.9, 1.0, 0.5, 0.2, 0.5, 1.0, 1.9, 4.0, 7.0, 15, 58],
    15: [88, 18, 9.0, 5.0, 2.5, 1.3, 0.5, 0.3, 0.3, 0.5, 1.3, 2.5, 5.0, 9.0, 18, 88],
    16: [110, 41, 15, 7.0, 4.0, 2.0, 1.0, 0.5, 1.0, 2.0, 4.0, 7.0, 15, 41, 110],
  },
  high: {
    8: [29, 4.0, 1.5, 0.3, 0.2, 0.3, 1.5, 4.0, 29],
    9: [43, 7.0, 2.0, 0.6, 0.2, 0.2, 0.6, 2.0, 7.0, 43],
    10: [76, 10, 3.0, 0.9, 0.3, 0.2, 0.3, 0.9, 3.0, 10, 76],
    11: [120, 14, 4.3, 1.4, 0.4, 0.2, 0.2, 0.4, 1.4, 4.3, 14, 120],
    12: [170, 24, 8.1, 2.0, 0.7, 0.2, 0.2, 0.2, 0.7, 2.0, 8.1, 24, 170],
    13: [260, 37, 11, 4.0, 1.0, 0.2, 0.2, 0.2, 0.2, 1.0, 4.0, 11, 37, 260],
    14: [420, 56, 18, 5.0, 1.9, 0.3, 0.2, 0.2, 0.2, 1.9, 5.0, 18, 56, 420],
    15: [620, 83, 27, 8.0, 3.0, 0.5, 0.2, 0.2, 0.2, 0.2, 0.5, 3.0, 8.0, 27, 83, 620],
    16: [1000, 130, 26, 9.0, 4.0, 2.0, 0.2, 0.2, 0.2, 2.0, 4.0, 9.0, 26, 130, 1000],
  },
};
