"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function MesVentesPage() {
  const [ventes, setVentes] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push("/login"); return; }

      const today = new Date(); today.setHours(0, 0, 0, 0);

      const { data: hist } = await supabase
        .from("status_history")
        .select("article_id, created_at")
        .eq("nouveau_statut", "vendu")
        .eq("changed_by", session.user.id)
        .gte("created_at", today.toISOString())
        .order("created_at", { ascending: false });

      if (hist && hist.length > 0) {
        const ids = hist.map((h: any) => h.article_id);
        const { data: arts } = await supabase.from("articles").select("*").in("id", ids);
        setVentes(arts || []);
        setTotal((arts || []).reduce((s: number, a: any) => s + (a.prix_vente || 0), 0));
      }
      setLoading(false);
    }
    init();
  }, [router]);

  if (loading) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#888" }}>Chargement...</div>;

  return (
    <div style={{ minHeight: "100vh", background: "#FAF9F6" }}>
      <div style={{ padding: "14px 20px", borderBottom: "1px solid #E8E6DF", display: "flex", alignItems: "center", gap: 10, background: "#fff" }}>
        <button onClick={() => router.push("/vendeuse")} style={{ background: "none", border: "none", fontSize: 15, cursor: "pointer", color: "#888", fontWeight: 600 }}>←</button>
        <span style={{ fontWeight: 700, fontSize: 16, color: "#1A1A1A" }}>Mes ventes du jour</span>
      </div>

      <div style={{ padding: 20 }}>
        <div style={{ padding: 16, borderRadius: 16, background: "#F5EFD9", marginBottom: 16, border: "1px solid #C5A55A" }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#8B7340" }}>{total.toLocaleString("fr-FR")} F</div>
          <div style={{ fontSize: 13, color: "#8B7340" }}>{ventes.length} article{ventes.length !== 1 ? "s" : ""}</div>
        </div>

        {ventes.map((item: any) => (
          <div key={item.id} onClick={() => router.push("/article/" + item.id)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #E8E6DF", cursor: "pointer" }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: "#F5F4F0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, border: "1px solid #E8E6DF" }}>👕</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A1A" }}>{item.taille} — {item.couleur}</div>
              <div style={{ fontSize: 12, color: "#888" }}>{item.ref_unique}</div>
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#2D8B55" }}>{item.prix_vente?.toLocaleString("fr-FR")} F</div>
          </div>
        ))}

        {ventes.length === 0 && <div style={{ padding: 24, textAlign: "center", color: "#888" }}>Pas encore de vente aujourd'hui</div>}
      </div>
    </div>
  );
}