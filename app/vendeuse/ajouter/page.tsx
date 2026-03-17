"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const CATS = [
  { id: "1", nom: "Hauts", emoji: "👕" }, { id: "2", nom: "Bas", emoji: "👖" },
  { id: "3", nom: "Robes", emoji: "👗" }, { id: "4", nom: "Vestes", emoji: "🧥" },
  { id: "5", nom: "Chaussures", emoji: "👟" }, { id: "6", nom: "Accessoires", emoji: "👜" },
];
const TAILLES = ["XS", "S", "M", "L", "XL", "XXL"];
const COULEURS = [
  { nom: "Noir", hex: "#1a1a1a" }, { nom: "Blanc", hex: "#f5f5f0" }, { nom: "Bleu", hex: "#3B82F6" },
  { nom: "Rouge", hex: "#EF4444" }, { nom: "Vert", hex: "#22C55E" }, { nom: "Jaune", hex: "#EAB308" },
  { nom: "Rose", hex: "#EC4899" }, { nom: "Violet", hex: "#8B5CF6" }, { nom: "Orange", hex: "#F97316" },
  { nom: "Marron", hex: "#92400E" }, { nom: "Gris", hex: "#9CA3AF" }, { nom: "Beige", hex: "#D2B48C" },
];

export default function AjouterPage() {
  const [userId, setUserId] = useState<string>("");
  const [hasPhoto, setHasPhoto] = useState(false);
  const [cat, setCat] = useState<any>(null);
  const [taille, setTaille] = useState<string | null>(null);
  const [couleur, setCouleur] = useState<any>(null);
  const [prix, setPrix] = useState("");
  const [saved, setSaved] = useState<any>(null);
  const [errMsg, setErrMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push("/login"); return; }
      setUserId(session.user.id);

      // Charger les catégories depuis Supabase
      const { data: cats } = await supabase.from("categories").select("*").order("ordre");
      if (cats && cats.length > 0) setCategories(cats);
    }
    init();
  }, [router]);

  async function doSave() {
    if (!cat) return setErrMsg("Catégorie requise");
    if (!taille) return setErrMsg("Taille requise");
    if (!couleur) return setErrMsg("Couleur requise");
    if (!prix || parseInt(prix) <= 0) return setErrMsg("Prix requis");
    setErrMsg("");
    setSaving(true);

    // Générer ref_unique via la fonction Supabase
    const { data: refData } = await supabase.rpc("generate_ref_unique");
    const refUnique = refData || "SHP-" + Date.now();

    const { data: article, error } = await supabase.from("articles").insert({
      ref_unique: refUnique,
      categorie_id: cat.id,
      taille: taille,
      couleur: couleur.nom,
      prix_vente: parseInt(prix),
      statut: "disponible",
      is_complete: false,
      created_via: "quick_add",
      created_by: userId,
    }).select().single();

    if (error) {
      setErrMsg("Erreur: " + error.message);
      setSaving(false);
      return;
    }

    // Ajouter dans l'historique
    await supabase.from("status_history").insert({
      article_id: article.id,
      ancien_statut: null,
      nouveau_statut: "disponible",
      changed_by: userId,
    });

    setSaved(article);
    setSaving(false);
  }

  function resetForm() {
    setSaved(null); setHasPhoto(false); setCat(null); setTaille(null); setCouleur(null); setPrix("");
  }

  if (saved) return (
    <div style={{ minHeight: "100vh", background: "#1A1A1A", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: 60, height: 60, borderRadius: "50%", background: "rgba(197,165,90,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, fontSize: 28, color: "#C5A55A" }}>✓</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: "#C5A55A", marginBottom: 4 }}>Article enregistré</div>
      <div style={{ fontSize: 14, color: "#888", marginBottom: 28 }}>{saved.ref_unique}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", maxWidth: 320 }}>
        <button onClick={resetForm} style={{ padding: 16, borderRadius: 14, border: "none", background: "#C5A55A", color: "#fff", fontWeight: 700, fontSize: 16, cursor: "pointer" }}>+ Ajouter un autre</button>
        <button onClick={() => router.push("/vendeuse")} style={{ padding: 14, borderRadius: 14, border: "1px solid #444", background: "none", fontWeight: 600, fontSize: 14, cursor: "pointer", color: "#888" }}>Retour</button>
      </div>
    </div>
  );

  const catList = categories.length > 0 ? categories : CATS;

  return (
    <div style={{ minHeight: "100vh", background: "#FAF9F6" }}>
      <div style={{ padding: "14px 20px", borderBottom: "1px solid #E8E6DF", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff" }}>
        <button onClick={() => router.push("/vendeuse")} style={{ background: "none", border: "none", fontSize: 15, cursor: "pointer", color: "#888", fontWeight: 600 }}>← Retour</button>
        <span style={{ fontWeight: 700, fontSize: 16, color: "#1A1A1A" }}>Ajout rapide</span>
        <div style={{ width: 60 }}/>
      </div>

      <div style={{ padding: 20 }}>
        <button onClick={() => setHasPhoto(!hasPhoto)} style={{ width: "100%", height: 110, borderRadius: 16, border: hasPhoto ? "2px solid #C5A55A" : "2px dashed #E8E6DF", background: hasPhoto ? "#F5EFD9" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", marginBottom: 20, fontSize: 15, color: hasPhoto ? "#8B7340" : "#888", fontWeight: 600 }}>
          {hasPhoto ? "📸 Photo prise" : "📷 Prendre une photo"}
        </button>

        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#888", marginBottom: 6, display: "block" }}>Catégorie *</label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {catList.map((c: any) => (
              <button key={c.id} onClick={() => setCat(c)} style={{ padding: "12px 8px", borderRadius: 12, border: (cat && cat.id === c.id) ? "2px solid #C5A55A" : "1px solid #E8E6DF", background: (cat && cat.id === c.id) ? "#F5EFD9" : "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, textAlign: "center", color: "#1A1A1A" }}>
                {c.emoji || "📦"} {c.nom}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#888", marginBottom: 6, display: "block" }}>Taille *</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {TAILLES.map(t => (
              <button key={t} onClick={() => setTaille(t)} style={{ padding: "10px 18px", borderRadius: 10, border: taille === t ? "2px solid #C5A55A" : "1px solid #E8E6DF", background: taille === t ? "#F5EFD9" : "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600, minWidth: 48, color: "#1A1A1A" }}>{t}</button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#888", marginBottom: 6, display: "block" }}>Couleur *</label>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {COULEURS.map(c => (
              <button key={c.nom} onClick={() => setCouleur(c)} style={{ width: 40, height: 40, borderRadius: "50%", border: (couleur && couleur.nom === c.nom) ? "3px solid #C5A55A" : "2px solid #E8E6DF", background: c.hex, cursor: "pointer" }} />
            ))}
          </div>
          {couleur && <div style={{ fontSize: 12, color: "#888", marginTop: 4 }}>{couleur.nom}</div>}
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#888", marginBottom: 6, display: "block" }}>Prix de vente (FCFA) *</label>
          <input type="number" inputMode="numeric" value={prix} onChange={e => setPrix(e.target.value)} placeholder="3500" style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: "1.5px solid #E8E6DF", fontSize: 22, fontWeight: 700, boxSizing: "border-box", background: "#fff", color: "#1A1A1A", outline: "none" }} />
        </div>

        {errMsg && <div style={{ padding: 10, borderRadius: 10, background: "#FAEAEA", color: "#7A2020", fontSize: 14, marginBottom: 16 }}>{errMsg}</div>}

        <button onClick={doSave} disabled={!hasPhoto || saving} style={{ width: "100%", padding: 18, borderRadius: 16, border: "none", background: (!hasPhoto || saving) ? "#E8E6DF" : "#C5A55A", color: "#fff", fontSize: 18, fontWeight: 700, cursor: (!hasPhoto || saving) ? "default" : "pointer", opacity: (!hasPhoto || saving) ? 0.5 : 1 }}>
          {saving ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>
    </div>
  );
}