import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const s = await createClient();

  const {
    data: { user },
  } = await s.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json(
      { error: "Não autorizado" },
      { status: 403 }
    );
  }

  const f = await req.formData();

  const productId = String(f.get("product_id") || "");

  const keys = String(f.get("keys") || "")
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);

  if (!productId || !keys.length) {
    return NextResponse.json(
      { error: "Informe as keys." },
      { status: 400 }
    );
  }

  const supabaseAdmin = getSupabaseAdmin();

  const rows = keys.map((key) => ({
    product_id: productId,
    key_value: key,
    status: "available",
  }));

  const { error } = await supabaseAdmin
    .from("license_keys")
    .insert(rows);

  if (error) {
    return NextResponse.json(
      { error: "Não foi possível cadastrar as keys." },
      { status: 500 }
    );
  }

  return NextResponse.redirect(new URL("/admin", req.url), 303);
}
