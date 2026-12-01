"use client";
import { useEffect,useState } from "react";
import { quoteForDay } from "@/lib/daily-quotes";
import { workspaceToday } from "@/lib/workspace-date";

export function DailyQuote(){
 const [quote,setQuote]=useState<string|null>(null);
 useEffect(()=>{
  let timer:ReturnType<typeof setTimeout>|undefined;
  const sync=()=>{
   if(timer!==undefined)clearTimeout(timer);
   const now=new Date();
   const date=workspaceToday(now);
   setQuote(quoteForDay(date));
   // Fortaleza uses UTC-03. Recheck on visibility/focus after device sleep.
   const next=Date.parse(date+"T00:00:00-03:00")+86_400_000;
   timer=setTimeout(sync,Math.max(1000,next-now.getTime()+100));
  };
  sync();
  window.addEventListener("focus",sync);
  document.addEventListener("visibilitychange",sync);
  return ()=>{
   if(timer!==undefined)clearTimeout(timer);
   window.removeEventListener("focus",sync);
   document.removeEventListener("visibilitychange",sync);
  };
 },[]);
 return <div className="ga-quote"><span aria-hidden="true">☀️</span><div><b>Frase do dia</b><p>{quote? `“${quote}”`:null}</p></div></div>;
}
