import { useEffect, useState } from "react";
import { api } from "../api/client";

interface SuggestionReassort {
  id: string;
  nom: string;
  reference: string;
  stockTotal: number;
  statutStock: "ZONE_ORANGE" | "ZONE_ROUGE";
  quantiteSuggeree: number;
  coutEstime: number;
  fournisseur: { id: string; nom: string; telephone?: string; delaiLivraisonJours?: number } | null;
}

function formatDA(montant: number) {
  return `${montant.toLocaleString("fr-FR")} DA`;
}

export function Reassort() {
  const [suggestions, setSuggestions] = useState<SuggestionReassort[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function charger() {
      const { data } = await api.get("/produits/alertes/reassort");
      setSuggestions(data);
      setChargement(false);
    }
    charger();
  }, []);

  if (chargement) return <p>Chargement...</p>;

  const coutTotal = suggestions.reduce((s, p) => s + p.coutEstime, 0);

  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Réassort à prévoir</h1>
      <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
        Produits à recommander avant rupture, avec quantité suggérée et contact fournisseur
      </p>

      <div className="card" style={{ marginBottom: 14, background: "var(--pink-light)" }}>
        <p style={{ fontSize: 12, color: "var(--pink-dark)", margin: "0 0 4px" }}>Budget estimé pour tout réassortir</p>
        <p style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#4B1528" }}>{formatDA(coutTotal)}</p>
      </div>

      {suggestions.length === 0 ? (
        <div className="card"><p style={{ margin: 0 }}>Aucun produit à recommander pour le moment — tout est en zone verte.</p></div>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Produit</th>
                <th>Stock actuel</th>
                <th>Statut</th>
                <th>Quantité suggérée</th>
                <th>Coût estimé</th>
                <th>Fournisseur</th>
              </tr>
            </thead>
            <tbody>
              {suggestions.map((s) => (
                <tr key={s.id}>
                  <td>{s.nom} <span style={{ color: "var(--text-muted)", fontSize: 11 }}>({s.reference})</span></td>
                  <td>{s.stockTotal}</td>
                  <td>
                    <span className={`badge ${s.statutStock === "ZONE_ROUGE" ? "rouge" : "orange"}`}>
                      {s.statutStock === "ZONE_ROUGE" ? "Zone rouge" : "Zone orange"}
                    </span>
                  </td>
                  <td>{s.quantiteSuggeree} unité(s)</td>
                  <td>{formatDA(s.coutEstime)}</td>
                  <td style={{ fontSize: 12 }}>
                    {s.fournisseur ? (
                      <>
                        {s.fournisseur.nom}
                        {s.fournisseur.telephone && <div style={{ color: "var(--text-secondary)" }}>📞 {s.fournisseur.telephone}</div>}
                        {s.fournisseur.delaiLivraisonJours != null && (
                          <div style={{ color: "var(--text-muted)" }}>Délai : {s.fournisseur.delaiLivraisonJours}j</div>
                        )}
                      </>
                    ) : (
                      <span style={{ color: "var(--text-muted)" }}>Non renseigné</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 12 }}>
        Suggestion calculée simplement (V1) : ramener le stock à deux fois le seuil d'alerte orange.
        Une prévision basée sur l'historique réel des ventes sera ajoutée en V2.
      </p>
    </div>
  );
}
