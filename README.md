# Shiro Store

Starter de loja de produtos digitais com Next.js, Supabase e Mercado Pago (Pix/checkout).

## O que já vem neste projeto
- Página inicial e catálogo de produtos ativos.
- Cadastro, login e logout com Supabase Auth.
- Área do cliente com pedidos e códigos entregues.
- Checkout do Mercado Pago.
- Webhook que consulta o pagamento diretamente no Mercado Pago antes de liberar a entrega.
- Painel administrativo simples para cadastrar produtos e inserir keys no estoque.
- SQL com RLS e função transacional para entregar uma key disponível sem duplicar entregas.

> Este projeto é um ponto de partida funcional, não uma loja pronta para produção. Faça testes em sandbox, configure domínio/HTTPS, política de privacidade, termos, suporte e validação fiscal/consumerista antes de vender.

## 1. Criar os serviços
1. Crie um projeto no Supabase.
2. No SQL Editor do Supabase, execute `supabase/schema.sql`.
3. Em Authentication > Providers, habilite Email. Configure confirmação de e-mail e URLs de redirecionamento para seu domínio.
4. Crie uma aplicação/credencial no Mercado Pago e obtenha o Access Token de teste. Faça testes antes de usar credenciais de produção.

## 2. Configurar localmente
Requer Node.js 20 ou superior.

```bash
npm install
cp .env.example .env.local
```

Preencha `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`: URL do projeto Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: chave anon/public.
- `SUPABASE_SERVICE_ROLE_KEY`: chave service_role (segredo; apenas servidor).
- `MERCADOPAGO_ACCESS_TOKEN`: token privado do Mercado Pago.
- `NEXT_PUBLIC_SITE_URL`: URL pública da loja, sem barra no final.
- `ADMIN_EMAIL`: e-mail exato da conta que terá acesso ao `/admin`.

Nunca coloque tokens privados em código do navegador, GitHub ou repositório público. Não faça commit do `.env.local`.

## 3. Rodar
```bash
npm run dev
```
Acesse http://localhost:3000. Cadastre a conta com o mesmo e-mail definido em `ADMIN_EMAIL` para abrir `/admin`.

## 4. Cadastrar e entregar produtos
1. Entre com a conta administradora.
2. Acesse `/admin` e cadastre os produtos.
3. Insira keys no estoque, uma por linha.
4. O estoque disponível é atualizado pela função SQL no momento da entrega.

## 5. Pagamentos
O checkout cria um pedido pendente e redireciona para o Mercado Pago. Configure a URL de notificação do webhook como:
`https://SEU-DOMINIO/api/webhook/mercadopago`

O webhook busca o pagamento pela API oficial, valida `approved` e chama a função SQL para entregar a key. Configure o domínio público e teste os eventos de pagamento pendente, aprovado, recusado e reenvio de notificações.

## 6. Publicar com GitHub + Vercel
1. Crie um repositório no GitHub e envie os arquivos.
2. Importe o repositório na Vercel.
3. Configure as mesmas variáveis de ambiente no painel da Vercel.
4. Faça deploy e configure `NEXT_PUBLIC_SITE_URL` com o domínio final.
5. Cadastre a URL do webhook no Mercado Pago.

## Importante antes de produção
- Adicione verificação de assinatura do webhook conforme a documentação vigente do Mercado Pago.
- Adicione proteção contra fraude, limites de tentativas, logs, alertas e monitoramento.
- Adicione política de reembolso, termos de uso, política de privacidade/LGPD e canal de atendimento.
- Faça backup e teste restauração do banco.
- Não anuncie nem distribua produtos que violem leis, direitos de terceiros ou os termos das plataformas/jogos.
- Considere implementar e-mail de confirmação, painel de pedidos completo e rate limiting.
