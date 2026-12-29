"use client";

import { useState } from "react";

export type ImageOption = { id: string; image: string; title_en?: string; title_fr?: string };

async function api(url: string, method: string, data: unknown) {
  const response = await fetch(url, { method, cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const result = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(result.error || "Une erreur est survenue.");
  return result;
}

export function ImagePicker({ value, label = "Image", media, onChange }: { value?: string; label?: string; media: ImageOption[]; onChange: (path: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (file.size > 8 * 1024 * 1024) { setError("Choisissez une image de 8 Mo maximum."); return; }
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) { setError("Utilisez une image PNG, JPG ou WebP."); return; }
    setBusy(true);
    try {
      const data = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("Lecture de l’image impossible.")); reader.readAsDataURL(file); });
      const uploaded = await api("/api/upload", "POST", { data });
      await api("/api/items", "POST", { c: "media", title_en: file.name, title_fr: file.name, image: uploaded.url, alt_en: file.name, alt_fr: file.name, status: "published", review: "no" });
      onChange(String(uploaded.url));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Téléversement impossible."); }
    finally { setBusy(false); }
  }
  return <div className="n-form"><label className="n-field"><span>{label} · Médiathèque</span><select value={value || ""} onChange={event => onChange(event.target.value)}><option value="">Aucune image</option>{value && !media.some(file => file.image === value) && <option value={value}>{value}</option>}{media.map(file => <option key={file.id} value={file.image}>{file.title_fr || file.title_en || file.image}</option>)}</select></label><label className="n-upload">{busy ? "Import en cours…" : "＋ Ajouter une image"}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={event => { void upload(event.target.files?.[0]); event.currentTarget.value = ""; }}/></label>{error && <p className="n-error" role="alert">{error}</p>}{value && <><img className="mk-preview" src={value} alt="Aperçu de l’image sélectionnée"/><button type="button" className="n-button secondary" onClick={() => onChange("")}>Retirer l’image</button></>}</div>;
}

