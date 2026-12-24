-- Execute este arquivo no SQL Editor do seu projeto Supabase.
create extension if not exists pgcrypto;

create table if not exists public.products (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 game text,
 description text,
 price_cents integer not null check(price_cents > 0),
 active boolean not null default true,
 stock_count integer not null default 0,
 created_at timestamptz not null default now()
);

create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 status text not null default 'pending',
 amount_cents integer not null,
 payment_reference text,
 payment_id text unique,
 created_at timestamptz not null default now()
);

create table if not exists public.order_items (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 product_id uuid references public.products(id),
 product_name text not null,
 unit_price_cents integer not null,
 delivered_key text,
 license_key_id uuid
);

create table if not exists public.license_keys (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 key_value text not null unique,
 status text not null default 'available' check(status in ('available','sold')),
 order_id uuid references public.orders(id),
 sold_at timestamptz,
 created_at timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders(user_id);
create index if not exists keys_product_status_idx on public.license_keys(product_id,status);

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.license_keys enable row level security;

-- Visitantes podem ver apenas produtos ativos.
create policy "public reads active products" on public.products for select using (active=true);
-- O cliente só pode consultar os próprios pedidos e itens.
create policy "users read own orders" on public.orders for select to authenticated using (auth.uid()=user_id);
create policy "users read own order items" on public.order_items for select to authenticated
 using (exists(select 1 from public.orders o where o.id=order_id and o.user_id=auth.uid()));
-- Não há policy pública para license_keys: as keys só são lidas/atribuídas no servidor.

-- Atualiza estoque e entrega exatamente uma key por item, dentro de transação.
create or replace function public.fulfill_paid_order(p_order_id uuid,p_payment_id text)
returns void language plpgsql security definer set search_path=public as $$
declare v_order public.orders%rowtype; v_item record; v_key public.license_keys%rowtype;
begin
 select * into v_order from public.orders where id=p_order_id for update;
 if not found then raise exception 'Pedido não encontrado'; end if;
 if v_order.status='paid' then return; end if;

 for v_item in select * from public.order_items where order_id=p_order_id for update loop
   select * into v_key from public.license_keys
   where product_id=v_item.product_id and status='available'
   order by created_at for update skip locked limit 1;
   if not found then raise exception 'Estoque insuficiente para o produto %',v_item.product_id; end if;
   update public.license_keys set status='sold',order_id=p_order_id,sold_at=now()
   where id=v_key.id;
   update public.order_items set delivered_key=v_key.key_value,license_key_id=v_key.id where id=v_item.id;
   update public.products set stock_count=(select count(*) from public.license_keys where product_id=v_item.product_id and status='available')
   where id=v_item.product_id;
 end loop;
 update public.orders set status='paid',payment_id=p_payment_id where id=p_order_id;
end; $$;

-- Apenas service_role deve executar a função (webhook servidor).
revoke all on function public.fulfill_paid_order(uuid,text) from public,anon,authenticated;
grant execute on function public.fulfill_paid_order(uuid,text) to service_role;
