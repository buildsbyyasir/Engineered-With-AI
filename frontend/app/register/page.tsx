"use client";
import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Command } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { ErrorMessage, Field } from "@/components/ui";
export default function RegisterPage(){
 const {register}=useAuth();const router=useRouter();const [form,setForm]=useState({organizationName:"",name:"",email:"",password:""});const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 const change=(key:keyof typeof form,value:string)=>setForm(f=>({...f,[key]:value}));
 async function submit(e:FormEvent){e.preventDefault();setError("");setBusy(true);try{await register(form);router.replace("/dashboard");}catch(err){setError(err instanceof Error?err.message:"Unable to create workspace");}finally{setBusy(false);}}
 return <main className="auth-page"><div className="auth-brand"><span className="brand-mark"><Command size={18}/></span>lead<span className="brand-light">orbit</span></div><div className="auth-card"><div className="auth-kicker">START YOUR WORKSPACE</div><h1>Build momentum.</h1><p>Create a workspace for your team’s leads, deals, and follow-ups.</p>{error&&<ErrorMessage>{error}</ErrorMessage>}<form onSubmit={submit} className="auth-form"><Field label="Company / workspace"><input required minLength={2} value={form.organizationName} onChange={e=>change("organizationName",e.target.value)} placeholder="Northstar Growth"/></Field><Field label="Your name"><input required minLength={2} value={form.name} onChange={e=>change("name",e.target.value)} placeholder="Alex Morgan"/></Field><Field label="Work email"><input type="email" required value={form.email} onChange={e=>change("email",e.target.value)} placeholder="you@company.com"/></Field><Field label="Password"><input type="password" required minLength={10} value={form.password} onChange={e=>change("password",e.target.value)} placeholder="At least 10 characters"/></Field><button className="button button-primary auth-submit" disabled={busy}>{busy?"Creating workspace…":"Create workspace"}<ArrowRight size={17}/></button></form><div className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></div></div><div className="auth-foot">Your data is separated by workspace.</div></main>;
}
