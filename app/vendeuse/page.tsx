"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function VendeusePage() {
  const [profile, setProfile] = useState<any>(null);
  const [todaySales, setTodaySales] = useState(0);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push("/login"); return; }

      const { data: prof } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
      if (!prof) { router.push("/login"); return; }
      setProfile(prof);

      // Compter ventes du jour
      const today = new Date(); today.setHours(0,0,0,0);
      const { count } = await supabase
        .from("status_history")
        .select("*", { count: "exact", head: true })
        .eq("nouveau_statut", "vendu")
        .eq("changed_by", session.user.id)
        .gte("created_at", today.toISOString());
      setTodaySales(count || 0);
      setLoading(false);
    }
    init();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading) return <div style={{ minHeight: "100vh", background: "#1A1A1A", display: "flex", alignItems: "center", justifyContent: "center", color: "#C5A55A" }}>Chargement...</div>;

  return (
    <div style={{ minHeight: "100vh", background: "#FAF9F6" }}>
      <div style={{ padding: "14px 20px", borderBottom: "1px solid #333", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#1A1A1A" }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#C5A55A" }}>ShapShap Shopping</div>
          <div style={{ fontSize: 12, color: "rgba(197,165,90,0.6)" }}>Bonjour {profile?.nom}</div>
        </div>
        <button onClick={handleLogout} style={{ background: "none", border: "1px solid #C5A55A", padding: "6px 14px", borderRadius: 8, fontSize: 12, cursor: "pointer", color: "#C5A55A", fontWeight: 600 }}>Sortir</button>
      </div>

      <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16, height: "calc(100vh - 60px)" }}>
        <button onClick={() => router.push("/vendeuse/scan")} style={{ flex: 2, borderRadius: 20, border: "none", background: "#1A1A1A", color: "#C5A55A", fontSize: 22, fontWeight: 700, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, boxShadow: "0 4px 24px rgba(0,0,0,.15)", letterSpacing: 0.5 }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#C5A55A" strokeWidth="1.8" strokeLinecap="round"><path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2"/><rect x="7" y="7" width="10" height="10" rx="1"/></svg>
          Scanner
        </button>

        <button onClick={() => router.push("/vendeuse/ajouter")} style={{ flex: 1.2, borderRadius: 20, border: "none", background: "#C5A55A", color: "#FFFFFF", fontSize: 20, fontWeight: 700, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 4px 24px rgba(197,165,90,.25)", letterSpacing: 0.5 }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Ajouter
        </button>

        <div style={{ display: "flex", gap: 10 }}>
          <div onClick={() => router.push("/vendeuse/recherche")} style={{ flex: 1, padding: "14px 16px", borderRadius: 14, border: "1px solid #E8E6DF", background: "#FFFFFF", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", color: "#888880", fontSize: 15 }}>
            🔍 Rechercher
          </div>
          <div onClick={() => router.push("/vendeuse/mes-ventes")} style={{ padding: "14px 18px", borderRadius: 14, background: todaySales > 0 ? "#F5EFD9" : "#F5F4F0", cursor: "pointer", fontWeight: 700, fontSize: 15, color: todaySales > 0 ? "#8B7340" : "#888880", display: "flex", alignItems: "center", border: todaySales > 0 ? "1px solid #C5A55A" : "1px solid #E8E6DF" }}>
            {todaySales} vente{todaySales !== 1 ? "s" : ""}
          </div>
        </div>
      </div>
    </div>
  );
}