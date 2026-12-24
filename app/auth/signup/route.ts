import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export async function POST(req:Request){
 const form=await req.formData(); const email=String(form.get("email")||""); const password=String(form.get("password")||""); const name=String(form.get("name")||"");
 if(password.length<8) return NextResponse.redirect(new URL("/cadastro",req.url));
 const supabase=await createClient(); const {error}=await supabase.auth.signUp({email,password,options:{data:{name}}});
 if(error) return NextResponse.redirect(new URL("/cadastro?error=1",req.url));
 return NextResponse.redirect(new URL("/login",req.url));
}
