import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { RapportJour, Produit } from "../api/types";

function formatDA(montant: number) {
  return `${montant.toLocaleString("fr-FR")} DA`;
}

export function Dashboard() {
  const [rapport, setRapport] = useState<RapportJour | null>(null);
  const [alertes, setAlertes] = useState<Produit[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    async function charger() {
      try {
        const [rapportRes, alertesRes] = await Promise.all([
          api.get("/rapports/jour"),
          api.get("/produits/alertes/stock"),
        ]);
        setRapport(rapportRes.data);
        setAlertes(alertesRes.data);
      } catch {
        setErreur("Impossible de charger le tableau de bord. Vérifie que l'API tourne sur http://localhost:3000.");
      } finally {
        setChargement(false);
      }
    }
    charger();
  }, []);

  if (chargement) return <p>Chargement...</p>;
  if (erreur) return <p style={{ color: "var(--red)" }}>{erreur}</p>;

  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Tableau de bord</h1>
      <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
        Aujourd'hui — site et caisse consolidés
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 12, marginBottom: "1.5rem" }}>
        <div className="card">
          <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "0 0 6px" }}>Chiffre d'affaires du jour</p>
          <p style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{formatDA(rapport?.chiffreAffaires ?? 0)}</p>
        </div>
        <div className="card">
          <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "0 0 6px" }}>Bénéfice estimé</p>
          <p style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{formatDA(rapport?.beneficeEstime ?? 0)}</p>
        </div>
        <div className="card">
          <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "0 0 6px" }}>Commandes en attente</p>
          <p style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{rapport?.commandesEnAttente ?? 0}</p>
        </div>
        <div className="card" style={{ background: alertes.length ? "var(--red-light)" : "var(--surface)" }}>
          <p style={{ fontSize: 12, color: alertes.length ? "var(--red)" : "var(--text-secondary)", margin: "0 0 6px" }}>
            Produits en alerte stock
          </p>
          <p style={{ fontSize: 22, fontWeight: 700, margin: 0, color: alertes.length ? "var(--red)" : "var(--text)" }}>
            {alertes.length}
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="card">
          <p style={{ fontSize: 13, fontWeight: 600, margin: "0 0 6px" }}>Ventes du site</p>
          <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
            {rapport?.nombreCommandesSite ?? 0} commande(s) — {formatDA(rapport?.ventesSite ?? 0)}
          </p>
        </div>
        <div className="card">
          <p style={{ fontSize: 13, fontWeight: 600, margin: "0 0 6px" }}>Ventes en caisse</p>
          <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
            {rapport?.nombreVentesCaisse ?? 0} vente(s) — {formatDA(rapport?.ventesCaisse ?? 0)}
          </p>
        </div>
      </div>

      {alertes.length > 0 && (
        <div className="card" style={{ marginTop: 12 }}>
          <p style={{ fontSize: 13, fontWeight: 600, margin: "0 0 10px" }}>Alertes de stock à traiter</p>
          <table>
            <thead>
              <tr><th>Produit</th><th>Stock</th><th>Statut</th></tr>
            </thead>
            <tbody>
              {alertes.map((p) => (
                <tr key={p.id}>
                  <td>{p.nom}</td>
                  <td>{p.stockTotal}</td>
                  <td>
                    <span className={`badge ${p.statutStock === "ZONE_ROUGE" ? "rouge" : "orange"}`}>
                      {p.statutStock === "ZONE_ROUGE" ? "Zone rouge" : "Zone orange"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
