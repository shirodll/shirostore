import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export default async function Admin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  if (user.email !== process.env.ADMIN_EMAIL) {
    redirect("/conta");
  }

  const supabaseAdmin = getSupabaseAdmin();

  const { data: products } = await supabaseAdmin
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="wrap section">
      <div className="eyebrow">ADMINISTRAÇÃO</div>

      <h1 style={{ fontFamily: "Space Grotesk" }}>
        Painel da Shiro
      </h1>

      <div
        className="card"
        style={{ maxWidth: 650, marginTop: 24 }}
      >
        <h2>Novo produto</h2>

        <form action="/api/admin/products" method="post">
          <label>
            Nome
            <input className="field" name="name" required />
          </label>

          <label>
            Jogo/categoria
            <input className="field" name="game" />
          </label>

          <label>
            Descrição
            <input className="field" name="description" />
          </label>

          <label>
            Preço em reais (ex.: 29.90)
            <input
              className="field"
              name="price"
              type="number"
              step=".01"
              min=".01"
              required
            />
          </label>

          <button className="btn primary">
            Cadastrar produto
          </button>
        </form>
      </div>

      <h2 style={{ marginTop: 35 }}>
        Estoque de produtos
      </h2>

      {products?.map((p) => (
        <div
          className="card"
          key={p.id}
          style={{ marginTop: 10 }}
        >
          <strong>{p.name}</strong>

          <p className="muted">
            {p.game} • estoque: {p.stock_count} •{" "}
            {p.active ? "Ativo" : "Inativo"}
          </p>

          <form action="/api/admin/keys" method="post">
            <input
              type="hidden"
              name="product_id"
              value={p.id}
            />

            <label>
              Adicionar keys (uma por linha)
              <textarea
                className="field"
                name="keys"
                rows={4}
                required
              />
            </label>

            <button className="btn">
              Adicionar ao estoque
            </button>
          </form>
        </div>
      ))}
    </main>
  );
}
