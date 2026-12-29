"use client";

import { useEffect, useState } from "react";

type Message = { id: string; c: "newsletter"; email: string; status: string; createdAt: string; };
async function api(url: string, method = "GET", body?: unknown) {
  const response = await fetch(url, { method, cache: "no-store", headers: method === "GET" ? undefined : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Une erreur est survenue.");
  return data;
}
export function NewsletterManager() {
  const [subscribers, setSubscribers] = useState<Message[]>([]);
  const [notice, setNotice] = useState("");
  async function reload() { setSubscribers(await api("/api/newsletter")); }
  useEffect(() => { reload().catch(error => setNotice(error.message)); }, []);
  async function remove(item: Message) {
    if (!window.confirm(`Supprimer l’abonnement de ${item.email} ?`)) return;
    try { await api("/api/newsletter/" + item.id, "DELETE"); await reload(); setNotice("Abonnement supprimé."); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Suppression impossible."); }
  }
  return <main className="n-screen"><div className="n-title"><div><small>UBUCHANGE · MESSAGES</small><h1>Messages newsletter</h1><p>Adresses inscrites pour recevoir les nouvelles d’UBUCHANGE.</p></div><a className="n-button secondary" href="/" target="_blank">Voir le site ↗</a></div>{notice && <p className="n-success" role="status">{notice}</p>}<section className="n-panel"><h2>Abonnés ({subscribers.length})</h2>{subscribers.length ? <div className="n-stack">{subscribers.map(item => <article className="n-listrow n-panel" key={item.id}><div><b>{item.email}</b><p>Inscrit le {new Date(item.createdAt).toLocaleString("fr-FR")}</p><small>Statut : {item.status}</small></div><button className="n-button danger" onClick={() => void remove(item)}>Supprimer</button></article>)}</div> : <p>Aucun abonnement pour le moment.</p>}</section><section className="n-panel"><h2>Envoi automatique</h2><p>Les inscriptions sont enregistrées. Pour expédier automatiquement les nouveautés par e-mail, configurez un fournisseur d’envoi dans les variables du serveur.</p></section></main>;
}
