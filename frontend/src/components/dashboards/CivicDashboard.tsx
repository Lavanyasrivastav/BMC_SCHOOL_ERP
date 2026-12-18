"use client";
import { useState } from "react";
import { Download, GraduationCap, Utensils, BookOpen, Wallet } from "lucide-react";
import { downloadCsv } from "@/lib/utils";
import { AdminDashboard } from "./AdminDashboard";

const schools = [
  ["G/North","Dadar Model School","Marathi",640,586,571,604,840000,621000],
  ["G/North","Mahim Model School","Urdu",412,389,389,412,550000,332000],
  ["K/East","Andheri Model School","English",785,723,713,760,950000,746500],
  ["K/East","Jogeshwari Model School","Hindi",529,461,459,501,680000,499000],
  ["M/East","Govandi Model School","Urdu",682,598,581,610,920000,720000],
  ["M/East","Mankhurd Model School","Marathi",470,448,448,470,610000,389000],
] as const;
const rows = schools.map(([ward,school,medium,enrolled,present,meals,kits,grant,spent]) =>
  ({ward,school,medium,enrolled,present,meals,kits,grant,spent,remaining:grant-spent}));
const fmt = (n:number) => n.toLocaleString("en-IN");
const pct = (n:number,d:number) => (100*n/d).toFixed(1)+"%";
export function CivicDashboard(){
  const [local,setLocal]=useState(false);
  const [ward,setWard]=useState("All wards");
  const [selected,select]=useState("");
  const list=rows.filter(r=>ward==="All wards" || r.ward===ward);
  const sum=(key:"enrolled"|"present"|"meals"|"kits"|"grant"|"spent")=>list.reduce((n,r)=>n+r[key],0);
  const school=list.find(r=>r.school===selected);
  const metrics=[
    {label:"Attendance",value:pct(sum("present"),sum("enrolled")),detail:fmt(sum("present"))+" of "+fmt(sum("enrolled"))+" present",icon:GraduationCap},
    {label:"Meals served",value:fmt(sum("meals")),detail:fmt(sum("present")-sum("meals"))+" fewer than attendance",icon:Utensils},
    {label:"Learning kits",value:fmt(sum("kits")),detail:fmt(sum("enrolled")-sum("kits"))+" pending distribution",icon:BookOpen},
    {label:"Unspent grants",value:"₹"+fmt(sum("grant")-sum("spent")),detail:pct(sum("spent"),sum("grant"))+" of allocation spent",icon:Wallet}
  ];
  return <>
    <div className="mb-5 inline-flex rounded-xl border bg-surface p-1 text-sm font-semibold">
      {["Municipal overview","School dashboard"].map((label,i)=><button key={label} aria-pressed={local===!!i} onClick={()=>setLocal(!!i)} className={"rounded-lg px-3 py-2 "+(local===!!i?"bg-primary text-white":"text-muted")}>{label}</button>)}
    </div>
    {local?<AdminDashboard/>:<div className="space-y-5">
      <section className="rounded-3xl border-b-4 border-[#c6a123] civic-hero p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <img src="/bmc.png" alt="BMC" className="h-20 w-20 rounded-full"/>
          <div className="flex-1"><p className="text-sm text-amber-200">बृहन्मुंबई महानगरपालिका · शिक्षण विभाग</p>
          <h1 className="my-1 font-display text-2xl font-bold sm:text-3xl">Municipal school overview</h1>
          <p className="text-sm text-white/90">Demo · 7 November 2026 · {list.length} sample schools · {fmt(sum("enrolled"))} learners</p></div>
          <select aria-label="Ward" className="rounded-xl bg-white px-4 py-3 font-semibold text-slate-900" value={ward} onChange={e=>{setWard(e.target.value);select("")}}>
            {["All wards",...Array.from(new Set(rows.map(r=>r.ward)))].map(w=><option key={w}>{w}</option>)}
          </select>
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(m=><div key={m.label} className="metric-tile civic-metric rounded-2xl border bg-surface p-5 shadow-sm">
        <div className="flex justify-between text-sm font-semibold text-muted">{m.label}<m.icon size={20} className="text-primary"/></div>
        <p className="my-2 text-2xl font-bold tabular-nums">{m.value}</p><p className="text-xs text-muted">{m.detail}</p>
      </div>)}</div>
      <section className="overflow-hidden rounded-2xl border bg-surface shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5"><div><h2 className="text-lg font-bold">School register</h2><p className="text-sm text-muted">Select a school for its daily figures and grant balance.</p></div>
        <button className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold text-primary" onClick={()=>downloadCsv("BMC-demo-register.csv",list)}><Download size={16}/>Export CSV</button></div>
        {school&&<div className="mx-5 mb-4 rounded-xl bg-primary-soft p-4 text-sm" aria-live="polite"><button className="float-right font-semibold text-primary" onClick={()=>select("")}>Close</button>
          <h3 className="font-bold">{school.school} · {school.medium}</h3>
          <p className="mt-2">{school.present} present · {school.enrolled-school.present} absent · {school.meals} meals served · {school.enrolled-school.kits} kits pending</p>
          <p className="mt-1">Allocated ₹{fmt(school.grant)} · Spent ₹{fmt(school.spent)} · Remaining ₹{fmt(school.remaining)}</p></div>}
        <div className="overflow-x-auto"><table className="ward-table w-full whitespace-nowrap text-left text-sm tabular-nums">
          <thead className="bg-surface-2 text-muted"><tr>{["School","Ward","Attendance","Meals","Kits pending","Grant spent"].map(k=><th key={k} className="px-5 py-3">{k}</th>)}</tr></thead>
          <tbody>{list.map(r=><tr key={r.school} className="border-t hover:bg-surface-2"><td className="px-5 py-3"><button className="font-semibold text-primary hover:underline" onClick={()=>select(r.school)}>{r.school}</button><p className="text-xs text-muted">{r.medium}</p></td>
          <td className="px-5">{r.ward}</td><td className="px-5">{pct(r.present,r.enrolled)}<div className="mt-1 h-1 w-20 rounded bg-surface-2"><div className="h-1 rounded bg-primary" style={{width:pct(r.present,r.enrolled)}}/></div></td>
          <td className="px-5">{r.meals}</td><td className="px-5">{r.enrolled-r.kits}</td><td className="px-5">₹{fmt(r.spent)}</td></tr>)}</tbody>
        </table></div>
      </section>
      <p className="text-xs text-muted">Illustrative municipal figures only. The school dashboard uses a separate sample campus.</p>
    </div>}
  </>;
}
