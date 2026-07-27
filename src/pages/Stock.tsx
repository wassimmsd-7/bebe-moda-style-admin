import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../api/client";
import type { Produit } from "../api/types";

type TypeMouvement = "ENTREE" | "SORTIE_VENTE_SITE" | "SORTIE_VENTE_CAISSE" | "AJUSTEMENT" | "RETOUR";

const LIBELLES_MOUVEMENT: Record<TypeMouvement, string> = {
  ENTREE: "Entrée (réassort)",
  SORTIE_VENTE_SITE: "Sortie — vente site",
  SORTIE_VENTE_CAISSE: "Sortie — vente caisse",
  AJUSTEMENT: "Ajustement (correction)",
  RETOUR: "Retour client",
};

export function Stock() {
  const [produits, setProduits] = useState<Produit[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  const [produitId, setProduitId] = useState("");
  const [varianteId, setVarianteId] = useState("");
  const [type, setType] = useState<TypeMouvement>("ENTREE");
  const [quantite, setQuantite] = useState("1");
  const [motif, setMotif] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  async function charger() {
    setChargement(true);
    try {
      const { data } = await api.get("/produits");
      setProduits(data);
    } catch {
      setErreur("Impossible de charger le stock. Vérifie que l'API tourne sur http://localhost:3000.");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  const produitSelectionne = produits.find((p) => p.id === produitId);
  const alertes = produits.filter((p) => p.statutStock !== "OK");

  async function handleMouvement(e: FormEvent) {
    e.preventDefault();
    setEnvoiEnCours(true);
    setMessage(null);
    try {
      const { data } = await api.post("/stock/mouvements", {
        produitId,
        varianteId,
        type,
        quantite: Number(quantite),
        motif: motif || undefined,
      });
      setMessage(`Stock mis à jour : nouveau stock de la variante = ${data.nouveauStock}`);
      setMotif("");
      await charger();
    } catch (err: any) {
      setMessage(err?.response?.data?.erreur || "Erreur lors de l'enregistrement du mouvement.");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  if (chargement) return <p>Chargement...</p>;
  if (erreur) return <p style={{ color: "var(--red)" }}>{erreur}</p>;

  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Stock</h1>
      <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
        Entrées, sorties, ajustements — synchronisé avec le site et la caisse
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="card">
          <p style={{ fontSize: 13, fontWeight: 600, margin: "0 0 12px" }}>Enregistrer un mouvement</p>
          <form onSubmit={handleMouvement}>
            <div style={{ marginBottom: 10 }}>
              <label htmlFor="produit">Produit</label>
              <select
                id="produit"
                value={produitId}
                onChange={(e) => { setProduitId(e.target.value); setVarianteId(""); }}
                required
              >
                <option value="">Choisir un produit</option>
                {produits.map((p) => (
                  <option key={p.id} value={p.id}>{p.nom} ({p.reference})</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 10 }}>
              <label htmlFor="variante">Variante</label>
              <select id="variante" value={varianteId} onChange={(e) => setVarianteId(e.target.value)} required>
                <option value="">Choisir une variante</option>
                {produitSelectionne?.variantes.map((v) => (
                  <option key={v.id} value={v.id}>
                    {[v.couleur, v.taille].filter(Boolean).join(" · ") || "Variante unique"} — stock actuel : {v.stock}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10, marginBottom: 10 }}>
              <div>
                <label htmlFor="type">Type de mouvement</label>
                <select id="type" value={type} onChange={(e) => setType(e.target.value as TypeMouvement)}>
                  {Object.entries(LIBELLES_MOUVEMENT).map(([valeur, libelle]) => (
                    <option key={valeur} value={valeur}>{libelle}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="quantite">Quantité</label>
                <input id="quantite" type="number" min={1} value={quantite} onChange={(e) => setQuantite(e.target.value)} required />
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label htmlFor="motif">Motif (optionnel)</label>
              <input id="motif" value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Ex : réassort fournisseur Donino" />
            </div>

            <button type="submit" className="primary" disabled={envoiEnCours}>
              {envoiEnCours ? "Enregistrement..." : "Enregistrer le mouvement"}
            </button>
            {message && <p style={{ fontSize: 12, marginTop: 10 }}>{message}</p>}
          </form>
        </div>

        <div className="card">
          <p style={{ fontSize: 13, fontWeight: 600, margin: "0 0 12px" }}>
            Alertes de stock ({alertes.length})
          </p>
          {alertes.length === 0 && <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>Aucune alerte pour le moment.</p>}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {alertes.map((p) => (
              <div
                key={p.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 10px",
                  borderRadius: "var(--radius)",
                  background: p.statutStock === "ZONE_ROUGE" ? "var(--red-light)" : "var(--orange-light)",
                }}
              >
                <span style={{ fontSize: 13, color: p.statutStock === "ZONE_ROUGE" ? "var(--red)" : "var(--orange)" }}>
                  {p.nom}
                </span>
                <span style={{ fontSize: 12, color: p.statutStock === "ZONE_ROUGE" ? "var(--red)" : "var(--orange)" }}>
                  {p.stockTotal} restant(s)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
