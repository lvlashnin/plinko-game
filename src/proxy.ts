import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ACCESS_TOKEN_KEY, LOGIN_PATH } from "./lib/constants";

export const proxy = (request: NextRequest) => {
  const token = request.cookies.get(ACCESS_TOKEN_KEY);

  if (!token) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  return NextResponse.next();
};

export const config = {
  matcher: ["/game/:path*", "/history/:path*", "/progress/:path*", "/profile/:path*"],
};
