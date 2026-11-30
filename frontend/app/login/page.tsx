"use client";
import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Command, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { ErrorMessage, Field } from "@/components/ui";
export default function LoginPage(){
 const {login}=useAuth();const router=useRouter();const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:FormEvent){e.preventDefault();setError("");setBusy(true);try{await login(email,password);router.replace("/dashboard");}catch(err){setError(err instanceof Error?err.message:"Unable to sign in");}finally{setBusy(false);}}
 return <main className="auth-page"><div className="auth-brand"><span className="brand-mark"><Command size={18}/></span>lead<span className="brand-light">orbit</span></div><div className="auth-card"><div className="auth-kicker">WELCOME BACK</div><h1>Good to see you.</h1><p>Sign in to your sales workspace and pick up where you left off.</p>{error&&<ErrorMessage>{error}</ErrorMessage>}<form onSubmit={submit} className="auth-form"><Field label="Work email"><div className="input-icon"><Mail size={17}/><input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com"/></div></Field><Field label="Password"><div className="input-icon"><LockKeyhole size={17}/><input type="password" required minLength={10} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></div></Field><button className="button button-primary auth-submit" disabled={busy}>{busy?"Signing in…":"Sign in"}<ArrowRight size={17}/></button></form><div className="auth-switch">New to Engineered With AI? <Link href="/register">Create a workspace</Link></div></div><div className="auth-foot">A calmer way to move opportunities forward.</div></main>;
}
