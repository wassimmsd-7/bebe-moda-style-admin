import { useEffect, useState, Fragment } from "react";
import { api } from "../api/client";

type Canal = "SITE" | "CAISSE";

interface LigneVente {
  nom: string;
  quantite: number;
  prixUnitaire: number;
}

interface Echeance {
  id: string;
  montant: number;
  dateEcheance: string;
  payee: boolean;
}

interface Vente {
  id: string;
  canal: Canal;
  client: { nom: string; telephone: string };
  statut: string;
  total: number;
  modePaiement: string;
  modeLivraison?: "DOMICILE" | "STOP_DESK";
  transporteur?: string;
  caissier?: string;
  echeances?: Echeance[];
  lignes: LigneVente[];
  date: string;
}

const LIBELLES_STATUT: Record<string, string> = {
  EN_ATTENTE: "En attente",
  A_CONFIRMER: "À confirmer",
  CONFIRMEE: "Confirmée",
  EN_PREPARATION: "En préparation",
  EXPEDIEE: "Expédiée",
  LIVREE: "Livrée",
  ANNULEE: "Annulée",
  RETOURNEE: "Retournée",
  PAYEE_CAISSE: "Payée (caisse)",
  SOLDEE: "Soldée (caisse)",
  VERSEMENT_EN_COURS: "Versement en cours",
};

const STATUTS_SITE_MODIFIABLES = [
  "EN_ATTENTE", "A_CONFIRMER", "CONFIRMEE", "EN_PREPARATION", "EXPEDIEE", "LIVREE", "ANNULEE", "RETOURNEE",
];

const GROUPES: { titre: string; statuts: string[]; couleur: string }[] = [
  { titre: "À confirmer / en attente", statuts: ["EN_ATTENTE", "A_CONFIRMER"], couleur: "orange" },
  { titre: "Confirmée / en préparation / expédiée", statuts: ["CONFIRMEE", "EN_PREPARATION", "EXPEDIEE"], couleur: "neutre" },
  { titre: "Livrée / payée", statuts: ["LIVREE", "PAYEE_CAISSE", "SOLDEE"], couleur: "ok" },
  { titre: "Versement ou crédit en cours", statuts: ["VERSEMENT_EN_COURS"], couleur: "orange" },
  { titre: "Annulée / retournée", statuts: ["ANNULEE", "RETOURNEE"], couleur: "rouge" },
];

function formatDA(montant: number) {
  return `${montant.toLocaleString("fr-FR")} DA`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function Commandes() {
  const [ventes, setVentes] = useState<Vente[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [detailOuvert, setDetailOuvert] = useState<string | null>(null);

  async function charger() {
    setChargement(true);
    try {
      const { data } = await api.get("/ventes");
      setVentes(data);
    } catch {
      setErreur("Impossible de charger les ventes. Vérifie que l'API tourne sur http://localhost:3000.");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  async function changerStatut(id: string, statut: string) {
    await api.patch(`/commandes/${id}/statut`, { statut });
    await charger();
  }

  if (chargement) return <p>Chargement...</p>;
  if (erreur) return <p style={{ color: "var(--red)" }}>{erreur}</p>;

  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Commandes & ventes</h1>
      <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
        Commandes du site et ventes en caisse, réunies et classées par état
      </p>

      {GROUPES.map((groupe) => {
        const ventesGroupe = ventes.filter((v) => groupe.statuts.includes(v.statut));
        return (
          <div key={groupe.titre} className="card" style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <p style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>{groupe.titre}</p>
              <span className={`badge ${groupe.couleur}`}>{ventesGroupe.length}</span>
            </div>

            {ventesGroupe.length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>Aucune vente dans cette catégorie.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Canal</th>
                    <th>Client</th>
                    <th>Téléphone</th>
                    <th>Total</th>
                    <th>Date</th>
                    <th></th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {ventesGroupe.map((v) => (
                    <Fragment key={v.id}>
                      <tr>
                        <td>
                          <span className={`badge ${v.canal === "SITE" ? "neutre" : "ok"}`}>
                            {v.canal === "SITE" ? "Site" : "Caisse"}
                          </span>
                        </td>
                        <td>{v.client.nom}</td>
                        <td>{v.client.telephone || "—"}</td>
                        <td>{formatDA(v.total)}</td>
                        <td style={{ fontSize: 12, color: "var(--text-secondary)" }}>{formatDate(v.date)}</td>
                        <td>
                          <button className="ghost" onClick={() => setDetailOuvert(detailOuvert === v.id ? null : v.id)}>
                            {detailOuvert === v.id ? "Masquer" : "Détails"}
                          </button>
                        </td>
                        <td>
                          {v.canal === "SITE" && (
                            <select value={v.statut} onChange={(e) => changerStatut(v.id, e.target.value)}>
                              {STATUTS_SITE_MODIFIABLES.map((s) => (
                                <option key={s} value={s}>{LIBELLES_STATUT[s]}</option>
                              ))}
                            </select>
                          )}
                        </td>
                      </tr>
                      {detailOuvert === v.id && (
                        <tr>
                          <td colSpan={7} style={{ background: "var(--surface-2)" }}>
                            <div style={{ padding: "8px 4px", fontSize: 12 }}>
                              <p style={{ margin: "0 0 6px", fontWeight: 600 }}>Articles</p>
                              {v.lignes.map((l, i) => (
                                <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                  <span>{l.nom} × {l.quantite}</span>
                                  <span>{formatDA(l.prixUnitaire * l.quantite)}</span>
                                </div>
                              ))}
                              {v.canal === "SITE" && (
                                <p style={{ marginTop: 8, color: "var(--text-secondary)" }}>
                                  Livraison : {v.modeLivraison === "DOMICILE" ? "Domicile" : "Stop desk"} — {v.transporteur} · Paiement : {v.modePaiement}
                                </p>
                              )}
                              {v.canal === "CAISSE" && (
                                <>
                                  <p style={{ marginTop: 8, color: "var(--text-secondary)" }}>
                                    Encaissé par : {v.caissier} · Mode : {v.modePaiement}
                                  </p>
                                  {v.echeances && v.echeances.length > 0 && (
                                    <div style={{ marginTop: 6 }}>
                                      <p style={{ margin: "0 0 4px", fontWeight: 600 }}>Échéances</p>
                                      {v.echeances.map((e) => (
                                        <div key={e.id} style={{ display: "flex", justifyContent: "space-between" }}>
                                          <span>{new Date(e.dateEcheance).toLocaleDateString("fr-FR")}</span>
                                          <span>{formatDA(e.montant)} — {e.payee ? "payée" : "à payer"}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      })}
    </div>
  );
}
