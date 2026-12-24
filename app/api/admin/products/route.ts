import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

async function isAdmin() {
  const s = await createClient();
  const {
    data: { user },
  } = await s.auth.getUser();

  return !!user && user.email === process.env.ADMIN_EMAIL;
}

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Não autorizado" },
      { status: 403 }
    );
  }

  const f = await req.formData();

  const name = String(f.get("name") || "");
  const price = Number(f.get("price"));

  if (!name || !Number.isFinite(price) || price <= 0) {
    return NextResponse.json(
      { error: "Dados inválidos" },
      { status: 400 }
    );
  }

  const supabaseAdmin = getSupabaseAdmin();

  await supabaseAdmin.from("products").insert({
    name,
    game: String(f.get("game") || ""),
    description: String(f.get("description") || ""),
    price_cents: Math.round(price * 100),
    active: true,
  });

  return NextResponse.redirect(new URL("/admin", req.url), 303);
}
