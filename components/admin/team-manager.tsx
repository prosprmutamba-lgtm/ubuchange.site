"use client";

import { useEffect, useState } from "react";
import { ImagePicker, type ImageOption } from "./image-picker";

type Member = { id: string; c: "team"; title_en?: string; title_fr?: string; body_en?: string; body_fr?: string; image?: string; alt_en?: string; alt_fr?: string; order?: number; status?: string; review?: string; [key: string]: unknown };
async function api(url: string, method = "GET", data?: unknown) {
  const response = await fetch(url, { method, cache: "no-store", headers: method === "GET" ? undefined : { "Content-Type": "application/json" }, body: data === undefined ? undefined : JSON.stringify(data) });
  const result = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(result.error || "Une erreur est survenue.");
  return result;
}
function Field({ label, value, onChange }: { label: string; value: unknown; onChange: (value: string) => void }) {
  return <label className="n-field"><span>{label}</span><input value={String(value || "")} onChange={event => onChange(event.target.value)}/></label>;
}

export function TeamManager() {
  const [members, setMembers] = useState<Member[]>([]);
  const [media, setMedia] = useState<ImageOption[]>([]);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  async function reload() {
    const items: Array<{ id: string; c: string; image?: unknown; title_en?: string; title_fr?: string; order?: number }> = await api("/api/items");
    setMembers(items.filter((item): item is Member => item.c === "team").sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)));
    setMedia(items.filter(item => item.c === "media" && typeof item.image === "string").map(item => ({ id: item.id, image: String(item.image), title_en: item.title_en, title_fr: item.title_fr })));
  }
  useEffect(() => { reload().catch(error => setNotice(error.message)); }, []);
  function update(id: string, patch: Partial<Member>) { setMembers(current => current.map(member => member.id === id ? { ...member, ...patch } : member)); }
  async function addMember() {
    setNotice(""); setBusy("new");
    try {
      const created = await api("/api/items", "POST", { c: "team", title_en: "New team member", title_fr: "Nouveau membre de l’équipe", body_en: "Role", body_fr: "Fonction", order: members.length + 1, status: "published", review: "no" });
      await reload(); setNotice("Profil ajouté. Ajoutez son portrait et ses informations.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Échec de l’ajout."); }
    finally { setBusy(""); }
  }
  async function removeMember(member: Member) {
    if (!window.confirm(`Supprimer le profil de ${member.title_en || member.title_fr} ?`)) return;
    setBusy(member.id); setNotice("");
    try { await api("/api/items/" + member.id, "DELETE"); await reload(); setNotice("Profil supprimé."); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Échec de la suppression."); }
    finally { setBusy(""); }
  }
  async function save(member: Member) {
    setBusy(member.id); setNotice("");
    try { await api("/api/items/" + member.id, "PUT", member); await reload(); setNotice("Profil et portrait enregistrés."); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Échec de l’enregistrement."); }
    finally { setBusy(""); }
  }
  return <main className="n-screen"><div className="n-title"><div><small>UBUCHANGE · ÉQUIPE</small><h1>Team & portraits</h1><p>Chaque portrait reste associé au profil de son propriétaire et s’affiche sur la page À propos.</p></div><a className="n-button secondary" href="/about" target="_blank">Voir l’équipe ↗</a></div>{notice && <p className="n-success" role="status">{notice}</p>}
    <section className="n-panel"><div className="n-stack">{members.map(member => <article className="n-panel pg-card team-admin-card" key={member.id}><header><div><h2>{member.title_fr || member.title_en || "Membre de l’équipe"}</h2><p>{member.body_fr || member.body_en || "Fonction à préciser"}</p></div><span className={member.status === "published" ? "pg-status live" : "pg-status"}>{member.status === "published" ? "Visible" : "Masqué"}</span></header><div className="n-form"><Field label="Name · English" value={member.title_en} onChange={value => update(member.id, { title_en: value })}/><Field label="Nom · Français" value={member.title_fr} onChange={value => update(member.id, { title_fr: value })}/><Field label="Role · English" value={member.body_en} onChange={value => update(member.id, { body_en: value })}/><Field label="Fonction · Français" value={member.body_fr} onChange={value => update(member.id, { body_fr: value })}/><ImagePicker label={`Portrait de ${member.title_fr || member.title_en || "ce membre"}`} value={member.image} media={media} onChange={image => update(member.id, { image, alt_en: `Portrait of ${member.title_en || "team member"}`, alt_fr: `Portrait de ${member.title_fr || "ce membre de l’équipe"}` })}/><Field label="Image description · English" value={member.alt_en} onChange={value => update(member.id, { alt_en: value })}/><Field label="Description de l’image · Français" value={member.alt_fr} onChange={value => update(member.id, { alt_fr: value })}/></div><div className="tx-actions"><button className="n-button" disabled={!!busy} onClick={() => void save(member)}>{busy === member.id ? "Enregistrement…" : "Enregistrer le profil"}</button><button className="n-button danger" disabled={!!busy} onClick={() => void removeMember(member)}>Supprimer la personne</button></div></article>)}</div>{!members.length && <p>Aucun profil d’équipe trouvé.</p>}</section>
  </main>;
}

