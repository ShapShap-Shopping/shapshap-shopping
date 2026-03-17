"use client";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter, useParams } from "next/navigation";

const STAT: any = {
  disponible: { label: "Disponible", bg: "#2D8B55", bgL: "#E8F5ED", txt: "#1A5C35" },
  reserve: { label: "Réservé", bg: "#C97A2E", bgL: "#FDF3E3", txt: "#8B5A1D" },
  vendu: { label: "Vendu", bg: "#B83D3D", bgL: "#FAEAEA", txt: "#7A2020" },
};

export default function ArticlePage() {
  const params = useParams();
  const articleId = params.id as string;
  const [article, setArticle] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showReserve, setShowReserve] = useState(false);
  const [resNom, setResNom] = useState("");
  const [resContact, setResContact] = useState("");
  const [resAvance, setResAvance] = useState("");
  const prevStatRef = useRef("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push("/login"); return; }
      setUserId(session.user.id);

      const { data: art } = await supabase.from("articles").select("*").eq("id", articleId).single();
      if (!art) { router.back(); return; }
      setArticle(art);
      prevStatRef.current = art.statut;

      const { data: hist } = await supabase.from("status_history").select("*, profiles:changed_by(nom)").eq("article_id", articleId).order("created_at", { ascending: false });
      setHistory(hist || []);
      setLoading(false);
    }
    init();
  }, [articleId, router]);

  async function changeStatut(newStatut: string, extra?: any) {
    if (!article || newStatut === article.statut) return;
    prevStatRef.current = article.statut;

    await supabase.from("articles").update({ statut: newStatut }).eq("id", article.id);

    const histEntry: any = {
      article_id: article.id,
      ancien_statut: article.statut,
      nouveau_statut: newStatut,
      changed_by: userId,
    };
    if (extra) {
      histEntry.client_nom = extra.client_nom;
      histEntry.client_contact = extra.client_contact;
      histEntry.montant_avance = extra.montant_avance;
    }
    await supabase.from("status_history").insert(histEntry);

    setArticle({ ...article, statut: newStatut });
    setToastMsg("→ " + STAT[newStatut].label);

    // Recharger l'historique
    const { data: hist } = await supabase.from("status_history").select("*, profiles:changed_by(nom)").eq("article_id", articleId).order("created_at", { ascending: false });
    setHistory(hist || []);
  }

  function handleTap(ns: string) {
    if (ns === "reserve") { setShowReserve(true); return; }
    changeStatut(ns);
  }

  function confirmReserve() {
    if (!resNom || !resContact) { alert("Nom et contact requis"); return; }
    changeStatut("reserve", { client_nom: resNom, client_contact: resContact, montant_avance: resAvance ? parseInt(resAvance) : 0 });
    setShowReserve(false);
    setResNom(""); setResContact(""); setResAvance("");
  }

  async function undo() {
    if (prevStatRef.current) {
      await supabase.from("articles").update({ statut: prevStatRef.current }).eq("id", article.id);
      setArticle({ ...article, statut: prevStatRef.current });
      setToastMsg(null);
    }
  }

  function fd(iso: string) {
    const d = new Date(iso);
    return d.getDate().toString().padStart(2, "0") + "/" + (d.getMonth() + 1).toString().padStart(2, "0") + " " + d.getHours().toString().padStart(2, "0") + "h" + d.getMinutes().toString().padStart(2, "0");
  }

  if (loading) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#888" }}>Chargement...</div>;
  if (!article) return null;

  const sc = STAT[article.statut];

  return (
    <div style={{ minHeight: "100vh", background: "#FAF9F6" }}>
      <div style={{ background: sc.bg, padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button onClick={() => router.back()} style={{ background: "rgba(255,255,255,.2)", border: "none", color: "#fff", padding: "8px 16px", borderRadius: 10, fontWeight: 600, cursor: "pointer" }}>← Retour</button>
        <span style={{ color: "#fff", fontWeight: 700, fontSize: 18 }}>{sc.label}</span>
      </div>

      <div style={{ padding: 20 }}>
        <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
          <div style={{ width: 110, height: 110, borderRadius: 14, background: "#F5F4F0", border: "1px solid #E8E6DF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44 }}>👕</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{article.ref_unique}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#1A1A1A", marginBottom: 8 }}>{article.prix_vente?.toLocaleString("fr-FR")} F</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {[article.taille, article.couleur, article.marque].filter(Boolean).map((tag: string, i: number) => (
                <span key={i} style={{ padding: "4px 12px", borderRadius: 20, background: "#F5F4F0", fontSize: 12, fontWeight: 600, color: "#2D2D2D", border: "1px solid #E8E6DF" }}>{tag}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Boutons statut */}
        <div style={{ fontSize: 12, fontWeight: 700, color: "#888", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Statut</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
          {Object.entries(STAT).map(([key, conf]: any) => (
            <button key={key} onClick={() => handleTap(key)} disabled={key === article.statut}
              style={{ padding: "18px 20px", borderRadius: 16, border: key === article.statut ? "2px solid " + conf.bg : "1px solid #E8E6DF", background: key === article.statut ? conf.bgL : "#fff", cursor: key === article.statut ? "default" : "pointer", opacity: key === article.statut ? 0.6 : 1, fontSize: 17, fontWeight: 700, color: key === article.statut ? conf.txt : "#2D2D2D", textAlign: "left" }}>
              {key === article.statut ? "✓ " + conf.label : conf.label}
            </button>
          ))}
        </div>

        {/* Historique */}
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #E8E6DF", padding: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#888", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Historique</div>
          {history.map((entry: any, idx: number) => (
            <div key={entry.id} style={{ padding: "10px 0", borderBottom: idx < history.length - 1 ? "1px solid #E8E6DF" : "none", display: "flex", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#1A1A1A" }}>
                  {entry.ancien_statut ? (STAT[entry.ancien_statut]?.label + " → " + STAT[entry.nouveau_statut]?.label) : "Enregistré"}
                </div>
                <div style={{ fontSize: 12, color: "#888" }}>par <strong>{entry.profiles?.nom || "—"}</strong></div>
                {entry.client_nom && <div style={{ fontSize: 12, color: "#8B5A1D" }}>Client: {entry.client_nom} • {entry.client_contact}{entry.montant_avance > 0 ? " • Avance: " + entry.montant_avance?.toLocaleString("fr-FR") + " F" : ""}</div>}
              </div>
              <div style={{ fontSize: 11, color: "#888", whiteSpace: "nowrap" }}>{fd(entry.created_at)}</div>
            </div>
          ))}
          {history.length === 0 && <div style={{ padding: 14, textAlign: "center", color: "#888", fontSize: 13 }}>Aucun historique</div>}
        </div>
      </div>

      {/* Modal réservation */}
      {showReserve && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 998 }}>
          <div style={{ background: "#fff", borderRadius: "24px 24px 0 0", padding: 24, width: "100%", maxWidth: 480 }}>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, color: "#1A1A1A" }}>Réservation</div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#888", marginBottom: 6, display: "block" }}>Nom *</label>
              <input value={resNom} onChange={e => setResNom(e.target.value)} style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "1.5px solid #E8E6DF", fontSize: 14, boxSizing: "border-box", outline: "none" }} />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#888", marginBottom: 6, display: "block" }}>Contact *</label>
              <input value={resContact} onChange={e => setResContact(e.target.value)} type="tel" style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "1.5px solid #E8E6DF", fontSize: 14, boxSizing: "border-box", outline: "none" }} />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#888", marginBottom: 6, display: "block" }}>Avance (FCFA)</label>
              <input value={resAvance} onChange={e => setResAvance(e.target.value)} type="number" style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "1.5px solid #E8E6DF", fontSize: 14, boxSizing: "border-box", outline: "none" }} />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowReserve(false)} style={{ flex: 1, padding: 14, borderRadius: 14, border: "1px solid #E8E6DF", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#888" }}>Annuler</button>
              <button onClick={confirmReserve} style={{ flex: 1, padding: 14, borderRadius: 14, border: "none", background: "#C97A2E", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Confirmer</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#1A1A1A", color: "#fff", padding: "12px 20px", borderRadius: 16, display: "flex", alignItems: "center", gap: 14, zIndex: 999, fontSize: 14, border: "1px solid #C5A55A" }}>
          <span>{toastMsg}</span>
          <button onClick={undo} style={{ background: "none", border: "1px solid #C5A55A", color: "#C5A55A", padding: "4px 12px", borderRadius: 8, fontWeight: 600, cursor: "pointer", fontSize: 13 }}>Annuler</button>
        </div>
      )}
    </div>
  );
}