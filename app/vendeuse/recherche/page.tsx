"use client";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const STAT: any = {
  disponible: { label: "Disponible", bgL: "#E8F5ED", txt: "#1A5C35" },
  reserve: { label: "Réservé", bgL: "#FDF3E3", txt: "#8B5A1D" },
  vendu: { label: "Vendu", bgL: "#FAEAEA", txt: "#7A2020" },
};

export default function RecherchePage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [filt, setFilt] = useState("tous");
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push("/login"); return; }
      const { data } = await supabase.from("articles").select("*").order("date_entree", { ascending: false });
      setArticles(data || []);
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
    init();
  }, [router]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const sortOrder: any = { disponible: 0, reserve: 1, vendu: 2 };
  const filtered = [...articles]
    .sort((a, b) => sortOrder[a.statut] - sortOrder[b.statut])
    .filter(item => {
      if (filt !== "tous" && item.statut !== filt) return false;
      if (!words.length) return true;
      const hay = [item.ref_unique, item.couleur, item.taille, item.marque || ""].join(" ").toLowerCase();
      return words.every((w: string) => hay.includes(w));
    });

  if (loading) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#888" }}>Chargement...</div>;

  return (
    <div style={{ minHeight: "100vh", background: "#FAF9F6" }}>
      <div style={{ padding: "14px 20px", borderBottom: "1px solid #E8E6DF", display: "flex", alignItems: "center", gap: 10, background: "#fff" }}>
        <button onClick={() => router.back()} style={{ background: "none", border: "none", fontSize: 15, cursor: "pointer", color: "#888", fontWeight: 600 }}>←</button>
        <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="Ex: robe rouge, Nike..."
          style={{ flex: 1, padding: "10px 14px", borderRadius: 10, border: "1.5px solid #E8E6DF", fontSize: 15, background: "#fff", outline: "none", color: "#1A1A1A" }} />
      </div>

      <div style={{ padding: "10px 20px", display: "flex", gap: 6 }}>
        {["tous", "disponible", "reserve", "vendu"].map(k => (
          <button key={k} onClick={() => setFilt(k)} style={{ padding: "6px 14px", borderRadius: 20, border: filt === k ? "none" : "1px solid #E8E6DF", background: filt === k ? "#1A1A1A" : "#F5F4F0", color: filt === k ? "#fff" : "#888", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            {k === "tous" ? "Tous" : STAT[k].label}
          </button>
        ))}
      </div>

      <div style={{ padding: "0 20px" }}>
        <div style={{ fontSize: 12, color: "#888", padding: "8px 0" }}>{filtered.length} résultat{filtered.length !== 1 ? "s" : ""}</div>
        {filtered.map(item => (
          <div key={item.id} onClick={() => router.push("/article/" + item.id)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #E8E6DF", cursor: "pointer" }}>
            <div style={{ width: 52, height: 52, borderRadius: 12, background: "#F5F4F0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, border: "1px solid #E8E6DF" }}>👕</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A1A" }}>{item.taille} — {item.couleur}</div>
              <div style={{ fontSize: 12, color: "#888" }}>{item.ref_unique}{item.marque ? " • " + item.marque : ""}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#1A1A1A" }}>{item.prix_vente?.toLocaleString("fr-FR")} F</div>
              <span style={{ padding: "3px 10px", fontSize: 11, fontWeight: 700, borderRadius: 20, background: STAT[item.statut]?.bgL, color: STAT[item.statut]?.txt, display: "inline-block" }}>{STAT[item.statut]?.label}</span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div style={{ padding: 24, textAlign: "center", color: "#888" }}>Aucun résultat</div>}
      </div>
    </div>
  );
}