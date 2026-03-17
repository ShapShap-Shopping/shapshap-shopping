"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin() {
    if (!email || !password) {
      setError("Email et mot de passe requis");
      return;
    }
    setLoading(true);
    setError("");

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError("Email ou mot de passe incorrect");
      setLoading(false);
      return;
    }

    // Récupérer le profil pour connaître le rôle
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profile?.role === "admin") {
      router.push("/admin");
    } else {
      router.push("/vendeuse");
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      background: "#1A1A1A",
    }}>
      <div style={{
        fontSize: 32,
        fontWeight: 700,
        color: "#C5A55A",
        marginBottom: 2,
        fontStyle: "italic",
        letterSpacing: 1,
      }}>
        ShapShap
      </div>
      <div style={{
        fontSize: 16,
        fontWeight: 700,
        color: "#FFFFFF",
        marginBottom: 8,
        letterSpacing: 2,
      }}>
        Shopping
      </div>
      <div style={{
        fontSize: 12,
        color: "rgba(197,165,90,0.5)",
        marginBottom: 36,
      }}>
        Gestion stock & boutique
      </div>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        width: "100%",
        maxWidth: 340,
      }}>
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(""); }}
          placeholder="Email"
          style={{
            width: "100%",
            padding: "14px 16px",
            borderRadius: 12,
            border: "1px solid #444",
            fontSize: 15,
            boxSizing: "border-box",
            background: "rgba(255,255,255,0.05)",
            color: "#FFFFFF",
            outline: "none",
          }}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setError(""); }}
          placeholder="Mot de passe"
          onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }}
          style={{
            width: "100%",
            padding: "14px 16px",
            borderRadius: 12,
            border: "1px solid #444",
            fontSize: 15,
            boxSizing: "border-box",
            background: "rgba(255,255,255,0.05)",
            color: "#FFFFFF",
            outline: "none",
          }}
        />

        {error && (
          <div style={{
            padding: "10px 14px",
            borderRadius: 10,
            background: "rgba(184,61,61,0.15)",
            color: "#E87070",
            fontSize: 13,
          }}>
            {error}
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: "100%",
            padding: 16,
            borderRadius: 14,
            border: "none",
            background: loading ? "#888" : "#C5A55A",
            color: "#FFFFFF",
            fontSize: 16,
            fontWeight: 700,
            cursor: loading ? "default" : "pointer",
            letterSpacing: 0.3,
          }}
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </div>
    </div>
  );
}