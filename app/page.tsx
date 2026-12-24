import Link from "next/link";

export default function Home() {
  return (
    <main className="wrap">
      <section className="hero">
        <div>
          <div className="eyebrow">DIGITAL GOODS • SHIRO STORE</div>

          <h1>
            Seu próximo nível começa <em>aqui.</em>
          </h1>

          <p>
            Uma experiência simples para encontrar produtos digitais,
            pagar com segurança e acessar suas compras sempre que
            entrar na sua conta.
          </p>

          <div className="row">
            <a className="btn primary" href="#produtos">
              Explorar produtos
            </a>

            <Link className="btn" href="/cadastro">
              Criar minha conta
            </Link>
          </div>
        </div>

        <div className="hero-card">
          <div className="eyebrow">SHIRO EXPERIENCE</div>

          <div className="big">SHIRO.</div>

          <h2>Compra simples. Acesso organizado.</h2>

          <p className="muted">
            Seus pedidos e códigos digitais ficam vinculados à sua conta.
          </p>

          <div className="tag">ENTREGA DIGITAL</div>
        </div>
      </section>

      <section className="section" id="produtos">
        <div className="sectionhead">
          <div>
            <div className="eyebrow">CATÁLOGO</div>
            <h2>Produtos em destaque</h2>
          </div>

          <span className="muted">0 produtos</span>
        </div>

        <div className="empty">
          Ainda não há produtos publicados. Volte em breve!
        </div>
      </section>
    </main>
  );
}
