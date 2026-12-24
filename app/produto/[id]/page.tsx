import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export default async function Produto({params}:{params:Promise<{id:string}>}){
 const {id}=await params; const supabase=await createClient(); const {data:p}=await supabase.from("products").select("*").eq("id",id).eq("active",true).single(); if(!p) notFound();
 const {data:{user}}=await supabase.auth.getUser();
 return <main className="wrap section"><div className="card" style={{maxWidth:720,margin:"35px auto"}}><span className="tag">{p.game||"Digital"}</span><h1 style={{fontFamily:"Space Grotesk",fontSize:38}}>{p.name}</h1><p className="muted">{p.description}</p><div className="price">R$ {(p.price_cents/100).toFixed(2).replace(".",",")}</div>{p.stock_count>0?<form action="/api/checkout" method="post"><input type="hidden" name="product_id" value={p.id}/><button className="btn primary" style={{width:"100%"}}>Comprar com Pix</button></form>:<div className="notice">Produto sem estoque no momento.</div>}{!user&&<p className="muted">Você precisará entrar ou criar uma conta para finalizar a compra.</p>}</div></main>;
}
