import Link from "next/link";
export default async function Login({searchParams}:{searchParams:Promise<{error?:string}>}) {
 const p=await searchParams;
 return <main className="wrap"><form className="form" action="/auth/login" method="post"><div className="eyebrow">BEM-VINDO DE VOLTA</div><h1>Entrar</h1>{p.error&&<div className="notice">Não foi possível entrar. Confira seus dados.</div>}<label>E-mail<input className="field" name="email" type="email" required /></label><label>Senha<input className="field" name="password" type="password" required /></label><button className="btn primary" style={{width:"100%"}}>Entrar na conta</button><p className="muted">Não tem conta? <Link href="/cadastro">Cadastre-se</Link></p></form></main>;
}
