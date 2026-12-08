"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
 const [name,setName]=useState("");const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);const router=useRouter();
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setError("");const response=await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,password})});const data=await response.json();if(!response.ok){setError(data.error||"Could not create your account.");setBusy(false);return;}const result=await signIn("credentials",{email,password,redirect:false});setBusy(false);if(result?.error){router.push("/login");return;}router.push("/account/orders");router.refresh();}
 return <main className="account-shell"><section className="account-card"><Link className="account-brand" href="/">E<span>&</span>E <small>KIDDIES STORE</small></Link><span className="account-kicker">JOIN THE HAPPY PLACE</span><h1>Create your account</h1><p>Register to check out, follow your orders and shop again with ease.</p><form onSubmit={submit}><label>Your name<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/></label><label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label><label>Password <small>(at least 8 characters)</small><input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/></label>{error&&<div className="form-error">{error}</div>}<button className="account-submit" disabled={busy}>{busy?"Creating account…":"Create account"}</button></form><div className="account-switch">Already registered? <Link href="/login">Sign in</Link></div><Link className="back-store" href="/">← Back to the store</Link></section></main>;
}
