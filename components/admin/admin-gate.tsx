"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";

type Role = "admin" | "editor" | "market";
const nav = [
  ["Vue générale", "/admin/dashboard", "◫"],
  ["Market", "/admin/market", "▣"],
  ["Texts EN / FR", "/admin/content", "文"],
  ["Programs", "/admin/programs", "♡"],
  ["Power of the banana", "/admin/banana", "◉"],
  ["Récits", "/admin/stories", "✎"],
  ["Team & portraits", "/admin/team", "♙"],
  ["Menu & home page", "/admin/navigation", "◈"],
  ["Buttons & links", "/admin/links", "↗"],
  ["Contact & social", "/admin/settings", "⚙"],
  ["Logo & partners", "/admin/branding", "✦"],
  ["Media library", "/admin/media", "▧"],
] as const;

export function AdminGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (pathname === "/admin/login") { setLoading(false); return; }
    fetch("/api/me", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error("Connexion requise");
      const user = await response.json();
      setRole(user.role);
      if (user.role === "market" && pathname !== "/admin/market") router.replace("/admin/market");
    }).catch(() => router.replace("/admin/login")).finally(() => setLoading(false));
  }, [pathname, router]);

  if (pathname === "/admin/login") return children;
  if (loading || !role) return <main className="admin-loading"><div className="loading-mark">U</div><p>Ouverture de votre espace…</p></main>;

  async function logout() {
    setSigningOut(true);
    try { await fetch("/api/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }); }
    finally { router.replace("/admin/login"); }
  }

  return <div className="admin-app"><aside className="admin-sidebar"><Link className="admin-brand" href="/"><img src="/logo.png" alt=""/><span><b>UBUCHANGE</b><small>ESPACE DE GESTION</small></span></Link><div className="admin-nav"><p className="nav-caption">MENU PRINCIPAL</p>{nav.filter(([,href])=>(href!=="/admin/market"||role==="admin"||role==="market")&&(href!=="/admin/stories"||role!=="market")&&(href!=="/admin/banana"||role!=="market")&&(href!=="/admin/team"||role!=="market")).map(([label,href,icon])=><Link key={href} href={href} aria-current={pathname===href?"page":undefined} className={`admin-nav-link ${pathname===href?"is-active":""}`}><span aria-hidden="true">{icon}</span>{label}</Link>)}{role==="admin"&&<><p className="nav-caption team-caption">ÉQUIPE</p><Link className={`admin-nav-link ${pathname==="/admin/users"?"is-active":""}`} href="/admin/users"><span aria-hidden="true">♙</span>Utilisateurs & rôles</Link></>}</div><div className="sidebar-bottom"><div className="sidebar-note"><b>Ensemble, nous avançons.</b><p>Gérez le site et les opportunités qu’il partage.</p></div><button className="admin-logout" disabled={signingOut} onClick={logout}><span aria-hidden="true">↪</span>{signingOut?"Déconnexion…":"Se déconnecter"}</button></div></aside><main className="admin-main"><header className="admin-topbar"><div><span className="top-kicker">UBUCHANGE / ADMIN</span><strong>{nav.find(([,href])=>href===pathname)?.[0]||"Administration"}</strong></div><div className="top-user"><span className="live-dot"/>Site actif<span className="user-avatar">{role==="admin"?"A":"E"}</span><span>{role==="admin"?"Administrateur":"Éditeur"}</span></div></header><div className="admin-content">{children}</div></main></div>;
}
