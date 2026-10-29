import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Guards /admin. Refreshes the Supabase session cookie, then requires the
 * signed-in user to be listed in public.admins. Every server action and route
 * handler re-checks this independently (see src/lib/auth/require-admin.ts).
 */

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/reset-password", "/admin/auth"];

function isPublicAdminPath(pathname: string) {
  return PUBLIC_ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function withNoIndex(response: NextResponse) {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Demo mode (no Supabase yet): only the login page, which explains the setup.
  if (!url || !key) {
    if (pathname === "/admin/login") return withNoIndex(NextResponse.next());
    return withNoIndex(NextResponse.redirect(new URL("/admin/login", request.url)));
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // getClaims() validates the JWT; do not run other code between client creation and this call.
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  const redirectTo = (path: string, params?: Record<string, string>) => {
    const target = new URL(path, request.url);
    Object.entries(params ?? {}).forEach(([k, v]) => target.searchParams.set(k, v));
    const redirect = NextResponse.redirect(target);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return withNoIndex(redirect);
  };

  if (isPublicAdminPath(pathname)) {
    if (userId && pathname === "/admin/login") {
      const { data: isAdmin } = await supabase.rpc("is_admin");
      if (isAdmin) return redirectTo("/admin");
    }
    return withNoIndex(response);
  }

  if (!userId) {
    return redirectTo("/admin/login", pathname !== "/admin" ? { next: pathname } : undefined);
  }

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return redirectTo("/admin/login", { error: "access" });
  }

  return withNoIndex(response);
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
