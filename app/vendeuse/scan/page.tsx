"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function ScanPage() {
  const [val, setVal] = useState("");
  const [error, setError] = useState("");
  const [recentArticles, setRecentArticles] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push("/login"); return; }

      const { data } = await supabase
        .from("articles")
        .select("id, ref_unique, couleur, taille, prix_vente, statut")
        .neq("statut", "vendu")
        .order("date_entree", { ascending: false })
        .limit(6);
      setRecentArticles(data || []);
    }
    init();
  }, [router]);

  async function handleScan(refOrId: string) {
    setError("");
    let { data: article } = await supabase
      .from("articles")
      .select("id")
      .eq("ref_unique", refOrId)
      .single();

    if (!article) {
      const { data: art2 } = await supabase
        .from("articles")
        .select("id")
        .eq("id", refOrId)
        .single();
      article = art2;
    }

    if (article) {
      router.push("/article/" + article.id);
    } else {
      setError("Article introuvable : " + refOrId);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#1A1A1A", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "16px 20px" }}>
        <button onClick={() => router.push("/vendeuse")} style={{ background: "rgba(197,165,90,0.15)", border: "1px solid rgba(197,165,90,0.3)", color: "#C5A55A", padding: "8px 16px", borderRadius: 10, fontWeight: 600, cursor: "pointer" }}>← Retour</button>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: 24 }}>
        {/* Zone visuelle scanner */}
        <div style={{ width: 220, height: 220, border: "2px solid #C5A55A", borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#C5A55A" strokeWidth="1.5" strokeLinecap="round">
            <path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2"/>
            <rect x="7" y="7" width="10" height="10" rx="1"/>
          </svg>
          <div style={{ color: "rgba(197,165,90,0.5)", fontSize: 13, textAlign: "center" }}>
            Scanner QR<br/>
            <span style={{ fontSize: 11 }}>Actif en production</span>
          </div>
        </div>

        {error && <div style={{ padding: "10px 16px", borderRadius: 10, background: "rgba(184,61,61,0.15)", color: "#E87070", fontSize: 13 }}>{error}</div>}

        {/* Saisie manuelle */}
        <div style={{ width: "100%", maxWidth: 340 }}>
          <div style={{ color: "rgba(197,165,90,0.4)", fontSize: 12, marginBottom: 8, textAlign: "center" }}>Saisir la référence</div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={val}
              onChange={e => setVal(e.target.value)}
              placeholder="SHP-..."
              style={{ flex: 1, padding: 12, borderRadius: 10, border: "1px solid #444", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 15, outline: "none" }}
              onKeyDown={e => { if (e.key === "Enter" && val) handleScan(val); }}
            />
            <button onClick={() => val && handleScan(val)} style={{ padding: "12px 20px", borderRadius: 10, border: "none", background: "#C5A55A", color: "#fff", fontWeight: 700, cursor: "pointer" }}>OK</button>
          </div>

          {/* Articles récents cliquables */}
          {recentArticles.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ color: "rgba(197,165,90,0.4)", fontSize: 12, marginBottom: 8, textAlign: "center" }}>Articles en stock</div>
              {recentArticles.map(a => (
                <div key={a.id} onClick={() => router.push("/article/" + a.id)}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", borderRadius: 10, border: "1px solid #333", background: "rgba(197,165,90,0.05)", marginBottom: 6, cursor: "pointer" }}>
                  <div>
                    <div style={{ color: "#C5A55A", fontSize: 13, fontWeight: 600 }}>{a.ref_unique}</div>
                    <div style={{ color: "#666", fontSize: 12 }}>{a.taille} • {a.couleur}</div>
                  </div>
                  <div style={{ color: "#C5A55A", fontWeight: 700, fontSize: 14 }}>{a.prix_vente?.toLocaleString("fr-FR")} F</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}