import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Shiro Store",
  description: "Loja digital Shiro Store",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <header className="wrap topbar">
          <Link className="logo" href="/">
            SHIRO<span> STORE</span>
          </Link>

          <nav>
            <Link href="/">Início</Link>
            <Link href="/#produtos">Produtos</Link>
            <Link href="/conta">Minha conta</Link>
          </nav>

          <div className="navright">
            <Link className="btn" href="/login">
              Entrar
            </Link>

            <Link className="btn primary" href="/cadastro">
              Criar conta
            </Link>
          </div>
        </header>

        {children}

        <footer className="footer">
          <div className="wrap">
            © {new Date().getFullYear()} Shiro Store. Produtos digitais
            entregues à conta do comprador.
            <br />
            <small>
              Compre apenas produtos que você esteja autorizado a utilizar.
              Confira os termos do jogo e do fornecedor.
            </small>
          </div>
        </footer>
      </body>
    </html>
  );
}
