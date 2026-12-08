"use client";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const router=useRouter();
  async function submit(e:FormEvent){e.preventDefault();setBusy(true);setError("");const result=await signIn("credentials",{email,password,redirect:false});setBusy(false);if(result?.error){setError("Email or password is incorrect.");return;}const params=new URLSearchParams(window.location.search);router.push(params.get("callbackUrl")||"/account/orders");router.refresh();}
  return <main className="account-shell"><section className="account-card"><Link className="account-brand" href="/">E<span>&</span>E <small>KIDDIES STORE</small></Link><span className="account-kicker">WELCOME BACK</span><h1>Sign in to your account</h1><p>See your orders and keep your little favourites close.</p><form onSubmit={submit}><label>Email address<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<div className="form-error">{error}</div>}<button className="account-submit" disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form><div className="account-switch">New to E & E? <Link href="/register">Create an account</Link></div><Link className="back-store" href="/">← Back to the store</Link></section></main>;
}
