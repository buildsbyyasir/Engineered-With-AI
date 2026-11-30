"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { Activity, ArrowUpRight, Building2, ChartNoAxesCombined, CheckSquare, CircleHelp, Command, LayoutDashboard, LogOut, Plus, Settings2, Target, Users } from "lucide-react";
import { useAuth } from "./auth-provider";

const nav = [
  {label:"Overview",href:"/dashboard",icon:LayoutDashboard},
  {label:"Leads",href:"/leads",icon:Users},
  {label:"Companies",href:"/companies",icon:Building2},
  {label:"Deals",href:"/deals",icon:Target},
  {label:"Tasks",href:"/tasks",icon:CheckSquare},
];
export function AppShell({children,title,subtitle,action}:{children:ReactNode;title:string;subtitle:string;action?:React.ReactNode}){
  const pathname=usePathname();const router=useRouter();const {user,ready,logout}=useAuth();
  useEffect(()=>{if(ready&&!user)router.replace("/login");},[ready,user,router]);
  if(!ready||!user)return <div className="loading-screen"><div className="loader"/>Preparing your workspace…</div>;
  return <div className="app-layout">
    <aside className="sidebar">
      <Link href="/dashboard" className="brand"><span className="brand-mark"><Command size={18}/></span><span>lead<span className="brand-light">orbit</span></span><span className="brand-beta">BETA</span></Link>
      <div className="workspace-switch"><div className="workspace-avatar">{user.organizationName?.slice(0,1).toUpperCase()||"W"}</div><div className="workspace-copy"><b>{user.organizationName||"Workspace"}</b><small>Starter workspace</small></div><Settings2 size={16}/></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="nav-list">{nav.map(item=>{const Icon=item.icon;const active=pathname===item.href;return <Link key={item.href} href={item.href} className={`nav-link ${active?"active":""}`}><Icon size={18}/><span>{item.label}</span>{item.href==="/leads"&&<span className="nav-dot"/>}</Link>;})}</nav>
      <div className="sidebar-promo"><div className="promo-icon"><ChartNoAxesCombined size={17}/></div><b>Know your next move.</b><p>Turn pipeline activity into a clearer sales plan.</p><Link href="/deals">View pipeline <ArrowUpRight size={14}/></Link></div>
      <div className="sidebar-bottom"><Link href="/tasks" className="nav-link"><CircleHelp size={17}/><span>Help & getting started</span></Link><div className="profile-row"><div className="profile-avatar">{user.name.slice(0,1).toUpperCase()}</div><div className="profile-copy"><b>{user.name}</b><small>{user.email}</small></div><button className="icon-button logout-button" aria-label="Sign out" onClick={()=>{logout();router.replace("/login");}}><LogOut size={16}/></button></div></div>
    </aside>
    <main className="main-panel"><header className="topbar"><div className="breadcrumb"><span>Workspace</span><span className="crumb-sep">/</span><b>{title}</b></div><div className="topbar-right"><span className="live-indicator">All changes saved</span><button className="topbar-avatar">{user.name.slice(0,1).toUpperCase()}</button></div></header>
      <div className="page-content"><div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>{children}</div>
      <footer className="app-footer"><span>Engineered With AI · Sales workspace</span><span>Built for focused growth</span></footer>
    </main>
  </div>;
}
