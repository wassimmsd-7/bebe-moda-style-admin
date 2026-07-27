import { useEffect, useState } from "react";
import { api, API_URL } from "../api/client";
import type { Produit, Saison } from "../api/types";

const SAISONS: { valeur: Saison; libelle: string; couleur: string }[] = [
  { valeur: "HIVER", libelle: "Hiver", couleur: "var(--blue-light)" },
  { valeur: "ETE", libelle: "Été", couleur: "var(--orange-light)" },
  { valeur: "AID", libelle: "Aïd", couleur: "var(--pink-light)" },
  { valeur: "RENTREE", libelle: "Rentrée scolaire", couleur: "var(--green-light)" },
  { valeur: "TOUTE_SAISON", libelle: "Toute saison", couleur: "var(--surface-2)" },
];

function formatDA(montant: number) {
  return `${montant.toLocaleString("fr-FR")} DA`;
}

export function Saisonnier() {
  const [produits, setProduits] = useState<Produit[]>([]);
  const [chargement, setChargement] = useState(true);
  const [enregistrementId, setEnregistrementId] = useState<string | null>(null);

  async function charger() {
    const { data } = await api.get("/produits");
    setProduits(data);
    setChargement(false);
  }

  useEffect(() => {
    charger();
  }, []);

  async function changerSaison(id: string, saison: Saison) {
    setEnregistrementId(id);
    await api.patch(`/produits/${id}`, { saison });
    await charger();
    setEnregistrementId(null);
  }

  if (chargement) return <p>Chargement...</p>;

  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Produits saisonniers</h1>
      <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
        Associe chaque produit à une saison pour préparer les mises en avant (bannières, promotions) au bon moment
      </p>

      {SAISONS.map((s) => {
        const produitsSaison = produits.filter((p) => p.saison === s.valeur);
        if (s.valeur === "TOUTE_SAISON" && produitsSaison.length === 0) return null;
        return (
          <div key={s.valeur} className="card" style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: s.couleur, display: "inline-block", border: "1px solid var(--border-strong)" }} />
              <p style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>{s.libelle}</p>
              <span className="badge neutre">{produitsSaison.length}</span>
            </div>
            {produitsSaison.length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>Aucun produit associé à cette saison pour le moment.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
                {produitsSaison.map((p) => (
                  <div key={p.id} style={{ background: "var(--surface-2)", borderRadius: "var(--radius)", padding: 8 }}>
                    {p.imageUrl && (
                      <img
                        src={`${API_URL}${p.imageUrl}`}
                        alt={p.nom}
                        style={{ width: "100%", height: 80, objectFit: "cover", borderRadius: 6, marginBottom: 6 }}
                      />
                    )}
                    <p style={{ fontSize: 12, fontWeight: 500, margin: "0 0 2px" }}>{p.nom}</p>
                    <p style={{ fontSize: 11, color: "var(--text-secondary)", margin: "0 0 6px" }}>{formatDA(p.prixVente)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div className="card">
        <p style={{ fontSize: 13, fontWeight: 600, margin: "0 0 12px" }}>Assigner une saison à un produit</p>
        <table>
          <thead>
            <tr><th>Produit</th><th>Saison actuelle</th><th>Changer</th></tr>
          </thead>
          <tbody>
            {produits.map((p) => (
              <tr key={p.id}>
                <td>{p.nom}</td>
                <td>{SAISONS.find((s) => s.valeur === p.saison)?.libelle || "Non définie"}</td>
                <td>
                  <select
                    value={p.saison || ""}
                    disabled={enregistrementId === p.id}
                    onChange={(e) => changerSaison(p.id, e.target.value as Saison)}
                  >
                    <option value="">Non définie</option>
                    {SAISONS.map((s) => (
                      <option key={s.valeur} value={s.valeur}>{s.libelle}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
