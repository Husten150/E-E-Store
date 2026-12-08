"use client";
import { useEffect,useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
const money=(n:number)=>"₦"+n.toLocaleString("en-NG");
export default function OrdersPage(){
 const {data:session,status}=useSession();const [orders,setOrders]=useState<any[]>([]);const [error,setError]=useState("");
 useEffect(()=>{if(status==="authenticated")fetch("/api/orders").then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setOrders(d.orders||[]);}).catch(e=>setError(e.message));},[status]);
 if(status==="loading")return <main className="account-shell">Loading your account…</main>;
 if(!session)return <main className="account-shell"><section className="account-card"><h1>Sign in to track orders</h1><Link className="account-submit link-button" href="/login">Sign in</Link></section></main>;
 return <main className="orders-shell"><header className="orders-header"><Link className="account-brand" href="/">E<span>&</span>E <small>KIDDIES STORE</small></Link><div><span>Hello, {session.user?.name}</span><button onClick={()=>signOut({callbackUrl:"/"})}>Sign out</button></div></header><section className="orders-content"><div className="orders-title"><div><span className="account-kicker">YOUR LITTLE SHOPPING JOURNEY</span><h1>My orders</h1><p>Track every lovely find from checkout to your doorstep.</p></div>{session.user?.role==="ADMIN"&&<Link href="/admin" className="admin-link">Open admin dashboard →</Link>}</div>{error&&<div className="form-error">{error}</div>}{!orders.length&&!error?<div className="empty-orders"><h2>No orders just yet</h2><p>Your next favourite find is waiting.</p><Link href="/" className="account-submit link-button">Explore the store</Link></div>:orders.map(order=><article className="order-card" key={order.id}><div className="order-card-head"><div><small>ORDER NUMBER</small><b>{order.orderNumber}</b></div><span className={"status-pill "+order.status.toLowerCase()}>{order.status}</span></div><div className="order-items">{order.items.map((item:any)=><div className="order-product" key={item.id}><img src={item.productImage} alt=""/><span>{item.productName} <small>Qty: {item.quantity}</small></span><b>{money(item.lineTotal)}</b></div>)}</div><div className="order-card-foot"><span>{new Date(order.createdAt).toLocaleDateString("en-NG")} · Payment {order.paymentStatus.toLowerCase()}</span><b>{money(order.total)}</b></div></article>)}</section></main>;
}
