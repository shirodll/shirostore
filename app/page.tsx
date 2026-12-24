import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const brl = (v: number) => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
export default async function Home() {
  const supabase = await createClient();
  const { data: products } = await supabase.from("products").select("id,name,game,description,price_cents").eq("active",true).order("created_at",{ascending:false});
  return <main className="wrap">
    <section className="hero"><div><div className="eyebrow">DIGITAL GOODS • SHIRO STORE</div><h1>Seu próximo nível começa <em>aqui.</em></h1><p>Uma experiência simples para encontrar produtos digitais, pagar com segurança e acessar suas compras sempre que entrar na sua conta.</p><div className="row"><a className="btn primary" href="#produtos">Explorar produtos</a><Link className="btn" href="/cadastro">Criar minha conta</Link></div></div>
    <div className="hero-card"><div className="eyebrow">SHIRO EXPERIENCE</div><div className="big">SHIRO.</div><h2>Compra simples. Acesso organizado.</h2><p className="muted">Seus pedidos e códigos digitais ficam vinculados à sua conta.</p><div className="tag">ENTREGA DIGITAL</div></div></section>
    <section className="section" id="produtos"><div className="sectionhead"><div><div className="eyebrow">CATÁLOGO</div><h2>Produtos em destaque</h2></div><span className="muted">{products?.length ?? 0} produtos</span></div>
      {!products?.length ? <div className="empty">Ainda não há produtos publicados. Volte em breve!</div> : <div className="grid">{products.map(p=><article className="card" key={p.id}><span className="tag">{p.game || "Digital"}</span><h3>{p.name}</h3><p className="muted">{p.description}</p><div className="price">{brl(p.price_cents/100)}</div><Link className="btn primary" href={`/produto/${p.id}`}>Ver produto</Link></article>)}</div>}
    </section>
  </main>;
}
