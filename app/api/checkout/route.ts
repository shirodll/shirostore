import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { MercadoPagoConfig, Preference } from "mercadopago";

export async function POST(req: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const form = await req.formData();
  const productId = String(form.get("product_id") || "");

  const {
    data: p,
    error: pe,
  } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .eq("active", true)
    .single();

  if (pe || !p || p.stock_count < 1) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const supabaseAdmin = getSupabaseAdmin();

  const {
    data: order,
    error: oe,
  } = await supabaseAdmin
    .from("orders")
    .insert({
      user_id: user.id,
      status: "pending",
      amount_cents: p.price_cents,
    })
    .select()
    .single();

  if (oe || !order) {
    return NextResponse.json(
      { error: "Não foi possível criar o pedido." },
      { status: 500 }
    );
  }

  await supabaseAdmin.from("order_items").insert({
    order_id: order.id,
    product_id: p.id,
    product_name: p.name,
    unit_price_cents: p.price_cents,
  });

  try {
    const client = new MercadoPagoConfig({
      accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
    });

    const preference = await new Preference(client).create({
      body: {
        items: [
          {
            id: p.id,
            title: p.name,
            quantity: 1,
            unit_price: p.price_cents / 100,
            currency_id: "BRL",
          },
        ],
        external_reference: order.id,
        back_urls: {
          success: `${process.env.NEXT_PUBLIC_SITE_URL}/conta`,
          failure: `${process.env.NEXT_PUBLIC_SITE_URL}/produto/${p.id}`,
          pending: `${process.env.NEXT_PUBLIC_SITE_URL}/conta`,
        },
        notification_url: `${process.env.NEXT_PUBLIC_SITE_URL}/api/webhook/mercadopago`,
        auto_return: "approved",
      },
    });

    await supabaseAdmin
      .from("orders")
      .update({ payment_reference: preference.id })
      .eq("id", order.id);

    return NextResponse.redirect(preference.init_point!, 303);
  } catch (e) {
    await supabaseAdmin
      .from("orders")
      .update({ status: "payment_error" })
      .eq("id", order.id);

    return NextResponse.json(
      {
        error:
          "Falha ao iniciar pagamento. Verifique a configuração do Mercado Pago.",
      },
      { status: 500 }
    );
  }
}
