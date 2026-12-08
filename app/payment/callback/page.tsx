"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function PaymentCallbackPage(){
 const params=useSearchParams();const [message,setMessage]=useState("Confirming your payment securely…");const [ok,setOk]=useState(false);
 useEffect(()=>{const reference=params.get("reference")||params.get("trxref");if(!reference){setMessage("No payment reference was supplied.");return;}fetch("/api/payments/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reference})}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Payment could not be confirmed.");setOk(true);setMessage("Payment confirmed. Your order "+d.orderNumber+" has been received.");localStorage.removeItem("ee-kiddies-cart");}).catch(e=>setMessage(e.message||"We could not confirm this payment."));},[params]);
 return <main className="account-shell"><section className="account-card callback-card"><div className={"callback-mark "+(ok?"paid":"")}>{ok?"✓":"…"}</div><h1>{ok?"Thank you!":"Checking your payment"}</h1><p>{message}</p><Link className="account-submit link-button" href="/account/orders">View my orders</Link><Link className="back-store" href="/">Return to store</Link></section></main>;
}
