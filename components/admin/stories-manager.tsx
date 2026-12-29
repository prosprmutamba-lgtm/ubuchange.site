"use client";

import { useEffect, useMemo, useState } from "react";

type Story = {
  id: string; c: "blog"; title_en?: string; title_fr?: string;
  excerpt_en?: string; excerpt_fr?: string; body_en?: string; body_fr?: string;
  category?: string; author?: string; date?: string; image?: string;
  alt_en?: string; alt_fr?: string; status?: string; review?: string;
  order?: number; [key: string]: unknown;
};
type Media = { id: string; image: string; title_en?: string; title_fr?: string };

async function api(url: string, method = "GET", data?: unknown) {
  const response = await fetch(url, { method, cache: "no-store", headers: method === "GET" ? undefined : { "Content-Type": "application/json" }, body: data === undefined ? undefined : JSON.stringify(data) });
  const result = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(result.error || "Une erreur est survenue.");
  return result;
}
const blank = (): Story => ({ id: "", c: "blog", title_en: "", title_fr: "", excerpt_en: "", excerpt_fr: "", body_en: "", body_fr: "", category: "Stories", author: "UBUCHANGE", date: new Date().toISOString().slice(0, 10), image: "", alt_en: "", alt_fr: "", status: "draft", review: "no", order: 0 });
function Field({ label, value, onChange, area = false }: { label: string; value: unknown; onChange: (value: string) => void; area?: boolean }) {
  return <label className="n-field"><span>{label}</span>{area ? <textarea rows={area ? 7 : 3} value={String(value || "")} onChange={event => onChange(event.target.value)} /> : <input value={String(value || "")} onChange={event => onChange(event.target.value)} />}</label>;
}
async function imageData(file: File) {
  if (file.size > 8 * 1024 * 1024) throw new Error("Choisissez une image de 8 Mo maximum.");
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Utilisez une image PNG, JPG ou WebP.");
  return new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("Lecture de l’image impossible.")); reader.readAsDataURL(file); });
}

export function StoriesManager() {
  const [stories, setStories] = useState<Story[]>([]);
  const [media, setMedia] = useState<Media[]>([]);
  const [draft, setDraft] = useState<Story | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");

  async function reload() {
    const items: Story[] = await api("/api/items");
    setStories(items.filter(item => item.c === "blog").sort((a, b) => (Number(b.order) || 0) - (Number(a.order) || 0)));
    setMedia(items.filter(item => item.c === "media" && typeof item.image === "string").map(item => ({ id: item.id, image: String(item.image), title_en: item.title_en, title_fr: item.title_fr })));
  }
  useEffect(() => { reload().catch(error => setNotice(error.message)); }, []);
  const visible = useMemo(() => stories.filter(story => [story.title_en, story.title_fr, story.category, story.author].some(value => String(value || "").toLocaleLowerCase().includes(query.toLocaleLowerCase()))), [stories, query]);
  const update = (id: string, patch: Partial<Story>) => setStories(current => current.map(story => story.id === id ? { ...story, ...patch } : story));

  async function upload(file: File, apply: (url: string) => void) {
    setBusy("image"); setNotice("");
    try {
      const data = await imageData(file);
      const result = await api("/api/upload", "POST", { data });
      await api("/api/items", "POST", { c: "media", title_en: file.name, title_fr: file.name, image: result.url, alt_en: file.name, alt_fr: file.name, status: "published", review: "no" });
      apply(result.url);
      setNotice("Image importée et ajoutée à la médiathèque.");
      await reload();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Téléversement impossible."); }
    finally { setBusy(""); }
  }
  async function save(story: Story, isNew = false) {
    setBusy(story.id || "new"); setNotice("");
    try { await api(isNew ? "/api/items" : "/api/items/" + story.id, isNew ? "POST" : "PUT", story); await reload(); setDraft(null); setNotice("Récit enregistré."); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Échec de l’enregistrement."); }
    finally { setBusy(""); }
  }
  async function remove(story: Story) {
    if (!confirm("Supprimer ce récit ?")) return;
    setBusy(story.id); setNotice("");
    try { await api("/api/items/" + story.id, "DELETE"); await reload(); setNotice("Récit supprimé."); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Suppression impossible."); }
    finally { setBusy(""); }
  }
  function form(story: Story, change: (patch: Partial<Story>) => void) {
    return <div className="n-form">
      <Field label="Title · English" value={story.title_en} onChange={value => change({ title_en: value })}/>
      <Field label="Titre · Français" value={story.title_fr} onChange={value => change({ title_fr: value })}/>
      <Field label="Short intro · English" value={story.excerpt_en} area onChange={value => change({ excerpt_en: value })}/>
      <Field label="Résumé · Français" value={story.excerpt_fr} area onChange={value => change({ excerpt_fr: value })}/>
      <Field label="Story · English" value={story.body_en} area onChange={value => change({ body_en: value })}/>
      <Field label="Récit · Français" value={story.body_fr} area onChange={value => change({ body_fr: value })}/>
      <Field label="Category" value={story.category} onChange={value => change({ category: value })}/>
      <Field label="Author" value={story.author} onChange={value => change({ author: value })}/>
      <Field label="Date" value={story.date} onChange={value => change({ date: value })}/>
      <label className="n-field"><span>Image du récit</span><select value={String(story.image || "")} onChange={event => change({ image: event.target.value })}><option value="">Aucune image</option>{media.map(file => <option key={file.id} value={file.image}>{file.title_fr || file.title_en || file.image}</option>)}</select></label>
      <label className="n-upload">＋ Importer une image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => { const file = event.target.files?.[0]; if (file) void upload(file, image => change({ image })); event.currentTarget.value = ""; }}/></label>
      <Field label="Image description · English" value={story.alt_en} onChange={value => change({ alt_en: value })}/>
      <Field label="Description de l’image · Français" value={story.alt_fr} onChange={value => change({ alt_fr: value })}/>
      {story.image && <img className="mk-preview" src={story.image} alt={story.alt_fr || story.title_fr || ""}/>}
      <label className="n-field"><span>Publication</span><select value={story.status || "draft"} onChange={event => change({ status: event.target.value })}><option value="draft">Brouillon · masqué</option><option value="published" disabled={story.review === "yes"}>Publié · visible</option></select></label>
    </div>;
  }

  return <main className="n-screen"><div className="n-title"><div><small>UBUCHANGE · ADMIN</small><h1>Récits</h1><p>Ajoutez et modifiez les récits du site avec leur texte, leur image et leur date.</p></div><div className="mk-head-actions"><a className="n-button secondary" href="/blog" target="_blank">Voir les récits ↗</a><button className="n-button" onClick={() => setDraft({ ...blank(), order: stories.length + 1 })}>＋ Ajouter un récit</button></div></div>
    {notice && <p className="n-success" role="status">{notice}</p>}
    <section className="n-panel"><label className="n-field"><span>Rechercher un récit</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Titre, catégorie ou auteur"/></label><div className="n-stack">{visible.map(story => <article className="n-panel pg-card" key={story.id}><header><div><h2>{story.title_fr || story.title_en || "Nouveau récit"}</h2><p>{story.category || "Sans catégorie"} · {story.date || "Sans date"}</p></div><span className={story.status === "published" ? "pg-status live" : "pg-status"}>{story.status === "published" ? "Publié" : "Brouillon"}</span></header>{form(story, patch => update(story.id, patch))}<div className="tx-actions"><button className="n-button danger" disabled={!!busy} onClick={() => void remove(story)}>Supprimer</button><button className="n-button" disabled={!!busy} onClick={() => void save(story)}>{busy === story.id ? "Enregistrement…" : "Enregistrer le récit"}</button></div></article>)}</div>{!visible.length && <p>Aucun récit correspondant à la recherche.</p>}</section>
    {draft && <div className="pg-backdrop"><section className="n-panel pg-dialog"><header><div><h2>Ajouter un récit</h2><p>Renseignez le titre, le texte et les images dans le dashboard.</p></div><button className="n-button secondary" onClick={() => setDraft(null)}>Fermer</button></header>{form(draft, patch => setDraft(current => current ? { ...current, ...patch } : null))}<div className="tx-actions"><button className="n-button secondary" onClick={() => setDraft(null)}>Annuler</button><button className="n-button" disabled={!!busy || !draft.title_en || !draft.title_fr} onClick={() => void save(draft, true)}>Créer le récit</button></div></section></div>}
  </main>;
}

