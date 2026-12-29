"use client";

import { useEffect, useState } from "react";
import { ImagePicker, type ImageOption } from "./image-picker";

type BananaPage = { id: string; c: "pages"; key: "home.banana"; image?: string; [key: string]: unknown };
async function api(url: string, method = "GET", data?: unknown) {
  const response = await fetch(url, { method, cache: "no-store", headers: method === "GET" ? undefined : { "Content-Type": "application/json" }, body: data === undefined ? undefined : JSON.stringify(data) });
  const result = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(result.error || "Une erreur est survenue.");
  return result;
}
function Field({ label, value, onChange, area = false }: { label: string; value: unknown; onChange: (value: string) => void; area?: boolean }) {
  return <label className="n-field"><span>{label}</span>{area ? <textarea rows={4} value={String(value || "")} onChange={event => onChange(event.target.value)} /> : <input value={String(value || "")} onChange={event => onChange(event.target.value)} />}</label>;
}

export function BananaManager() {
  const [page, setPage] = useState<BananaPage | null>(null);
  const [media, setMedia] = useState<ImageOption[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function reload() {
    const rows: Array<{ id: string; c: string; key?: string; image?: unknown; title_en?: string; title_fr?: string }> = await api("/api/items");
    const section = rows.find(item => item.c === "pages" && item.key === "home.banana");
    setPage(section as BananaPage || null);
    setMedia(rows.filter(item => item.c === "media" && typeof item.image === "string").map(item => ({ id: item.id, image: String(item.image), title_en: item.title_en, title_fr: item.title_fr })));
  }
  useEffect(() => { reload().catch(error => setNotice(error.message)); }, []);
  function update(key: string, value: string) { setPage(current => current ? { ...current, [key]: value } : current); }
  async function save() {
    if (!page) return;
    setBusy(true); setNotice("");
    try { await api("/api/items/" + page.id, "PUT", page); await reload(); setNotice("Section du bananier enregistrée."); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Échec de l’enregistrement."); }
    finally { setBusy(false); }
  }
  return <main className="n-screen"><div className="n-title"><div><small>UBUCHANGE · ACCUEIL</small><h1>The power of the banana</h1><p>Modifie le texte et l’image de cette section de la page d’accueil.</p></div><a className="n-button secondary" href="/" target="_blank">Voir l’accueil ↗</a></div>{notice && <p className="n-success" role="status">{notice}</p>}
    {page ? <section className="n-panel"><div className="n-form">
      <Field label="Titre · English" value={page.title_en} onChange={value => update("title_en", value)}/>
      <Field label="Titre · Français" value={page.title_fr} onChange={value => update("title_fr", value)}/>
      <Field label="Introduction · English" value={page.body_en} area onChange={value => update("body_en", value)}/>
      <Field label="Introduction · Français" value={page.body_fr} area onChange={value => update("body_fr", value)}/>
      <ImagePicker label="Illustration du bananier" value={page.image} media={media} onChange={image => update("image", image)}/>
      {[1, 2, 3, 4].map((step, index) => <fieldset className="n-panel" key={step}><legend>{["Harvest · Récolte", "Extract · Extraction", "Create · Création", "Market · Marché"][index]}</legend><Field label="Titre · English" value={page[`stage${step}_title_en`]} onChange={value => update(`stage${step}_title_en`, value)}/><Field label="Titre · Français" value={page[`stage${step}_title_fr`]} onChange={value => update(`stage${step}_title_fr`, value)}/><Field label="Description · English" value={page[`stage${step}_body_en`]} area onChange={value => update(`stage${step}_body_en`, value)}/><Field label="Description · Français" value={page[`stage${step}_body_fr`]} area onChange={value => update(`stage${step}_body_fr`, value)}/></fieldset>)}
    </div><div className="tx-actions"><button className="n-button" disabled={busy} onClick={() => void save()}>{busy ? "Enregistrement…" : "Enregistrer la section"}</button></div></section> : <section className="n-panel"><p>Cette section n’est pas encore chargée. Actualise le dashboard après avoir redémarré le serveur local.</p></section>}
  </main>;
}

