"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push("/login"); return; }
      setUser(session.user);

      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (!prof || prof.role !== "admin") { router.push("/login"); return; }
      setProfile(prof);
      setLoading(false);
    }
    init();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading) return <div style={{ minHeight: "100vh", background: "#1A1A1A", display: "flex", alignItems: "center", justifyContent: "center", color: "#C5A55A", fontSize: 18 }}>Chargement...</div>;

  return (
    <div style={{ minHeight: "100vh", background: "#FAF9F6" }}>
      {/* Header */}
      <div style={{ padding: "14px 20px", borderBottom: "1px solid #333", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#1A1A1A" }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#C5A55A" }}>ShapShap Shopping</div>
          <div style={{ fontSize: 12, color: "rgba(197,165,90,0.6)" }}>{profile?.nom} — Admin</div>
        </div>
        <button onClick={handleLogout} style={{ background: "none", border: "1px solid #C5A55A", padding: "6px 14px", borderRadius: 8, fontSize: 12, cursor: "pointer", color: "#C5A55A", fontWeight: 600 }}>Sortir</button>
      </div>

      {/* Contenu temporaire */}
      <div style={{ padding: 24, textAlign: "center" }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: "#1A1A1A", marginBottom: 8 }}>Bienvenue, {profile?.nom} !</div>
        <div style={{ fontSize: 14, color: "#888", marginBottom: 24 }}>Le tableau de bord admin arrive bientôt.</div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, maxWidth: 400, margin: "0 auto" }}>
          <div style={{ padding: 20, borderRadius: 16, background: "#E8F5ED", border: "1px solid #2D8B55" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#1A5C35" }}>0</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#1A5C35" }}>Disponibles</div>
          </div>
          <div style={{ padding: 20, borderRadius: 16, background: "#FDF3E3", border: "1px solid #C97A2E" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#8B5A1D" }}>0</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#8B5A1D" }}>Réservés</div>
          </div>
          <div style={{ padding: 20, borderRadius: 16, background: "#FAEAEA", border: "1px solid #B83D3D" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#7A2020" }}>0</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#7A2020" }}>Vendus</div>
          </div>
          <div style={{ padding: 20, borderRadius: 16, background: "#E8F0FB", border: "1px solid #3B7DD8" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#3B7DD8" }}>0</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#3B7DD8" }}>À compléter</div>
          </div>
        </div>

        <p style={{ marginTop: 24, fontSize: 13, color: "#888" }}>Connexion à Supabase : ✅ réussie</p>
      </div>
    </div>
  );
}