import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

// O webhook consulta o pagamento diretamente na API do Mercado Pago.
// Não confie apenas no status enviado pelo navegador ou pelo corpo do webhook.

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const paymentId = body?.data?.id || body?.id;

    if (!paymentId) {
      return NextResponse.json({ received: true });
    }

    const response = await fetch(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
        },
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Não foi possível validar o pagamento." },
        { status: 400 }
      );
    }

    const payment = await response.json();

    if (payment.status !== "approved") {
      return NextResponse.json({ received: true });
    }

    const orderId = payment.external_reference;

    if (!orderId) {
      return NextResponse.json({ received: true });
    }

    const supabaseAdmin = getSupabaseAdmin();

    // A função SQL bloqueia o pedido e uma key disponível,
    // evitando entrega duplicada.
    const { error } = await supabaseAdmin.rpc(
      "fulfill_paid_order",
      {
        p_order_id: orderId,
        p_payment_id: String(payment.id),
      }
    );

    if (error) {
      return NextResponse.json(
        { error: "Falha na entrega. Verifique o estoque e os logs." },
        { status: 500 }
      );
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: "Webhook inválido." },
      { status: 400 }
    );
  }
}
