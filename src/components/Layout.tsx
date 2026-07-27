import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const liens = [
  { to: "/", label: "Tableau de bord", icone: "📊" },
  { to: "/produits", label: "Produits", icone: "👕" },
  { to: "/stock", label: "Stock", icone: "📦" },
  { to: "/reassort", label: "Réassort", icone: "🔁" },
  { to: "/saisonnier", label: "Saisonnier", icone: "🌤️" },
  { to: "/fournisseurs", label: "Fournisseurs", icone: "🤝" },
  { to: "/commandes", label: "Commandes & ventes", icone: "🧾" },
];

export function Layout() {
  const { utilisateur, deconnecter } = useAuth();
  const navigate = useNavigate();

  function handleDeconnexion() {
    deconnecter();
    navigate("/connexion");
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside
        style={{
          width: 220,
          background: "var(--surface)",
          borderRight: "1px solid var(--border)",
          padding: "1.25rem 1rem",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ marginBottom: "1.5rem", padding: "0 0.25rem" }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>
            <span style={{ color: "var(--pink)" }}>Bèbè mo</span>
            <span style={{ color: "var(--blue)" }}>da style</span>
          </div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Panel administrateur</div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
          {liens.map((lien) => (
            <NavLink
              key={lien.to}
              to={lien.to}
              end={lien.to === "/"}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 10px",
                borderRadius: "var(--radius)",
                fontSize: 13,
                textDecoration: "none",
                color: isActive ? "var(--pink-dark)" : "var(--text-secondary)",
                background: isActive ? "var(--pink-light)" : "transparent",
                fontWeight: isActive ? 600 : 500,
              })}
            >
              <span>{lien.icone}</span>
              {lien.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, marginTop: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600 }}>{utilisateur?.nom}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8 }}>{utilisateur?.role}</div>
          <button className="ghost" onClick={handleDeconnexion} style={{ width: "100%" }}>
            Se déconnecter
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: "1.5rem 2rem", maxWidth: 1100 }}>
        <Outlet />
      </main>
    </div>
  );
}
