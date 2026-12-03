import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "@/lib/contest";

export function proxy(req: NextRequest) {
  if (isAdmin(req.headers.get("authorization"))) return NextResponse.next();
  return new NextResponse("Auth required", { status: 401, headers: { "www-authenticate": 'Basic realm="admin"' } });
}

export const config = { matcher: "/bubblebee/:path*" };
