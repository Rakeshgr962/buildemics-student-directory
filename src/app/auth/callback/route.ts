import { NextResponse } from "next/server";
import {
  getSafeRedirectPath,
  resolveSafeCallbackOrigin,
} from "@/lib/auth/redirects";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const safeOrigin = resolveSafeCallbackOrigin(request);
  if (!safeOrigin) {
    return NextResponse.json(
      { error: "Invalid callback host." },
      { status: 400 }
    );
  }

  const requestUrl = new URL(request.url);
  const { searchParams } = requestUrl;
  const code = searchParams.get("code");
  const providerError = searchParams.get("error");
  const nextPath = getSafeRedirectPath(searchParams.get("next"), "/dashboard");

  if (providerError) {
    const errorCode =
      providerError === "access_denied" ? "oauth_cancelled" : "oauth_failed";
    const loginUrl = new URL("/login", safeOrigin);
    loginUrl.searchParams.set("error", errorCode);
    return NextResponse.redirect(loginUrl);
  }

  if (!code) {
    const loginUrl = new URL("/login", safeOrigin);
    loginUrl.searchParams.set("error", "missing_code");
    return NextResponse.redirect(loginUrl);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (!error) {
    return NextResponse.redirect(new URL(nextPath, safeOrigin));
  }

  const loginUrl = new URL("/login", safeOrigin);
  loginUrl.searchParams.set("error", "oauth_failed");
  return NextResponse.redirect(loginUrl);
}
