import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../api/client";
import type { Fournisseur } from "../api/types";

const FORMULAIRE_VIDE = { nom: "", contact: "", telephone: "", email: "", delaiLivraisonJours: "", notes: "" };

export function Fournisseurs() {
  const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>([]);
  const [chargement, setChargement] = useState(true);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [editionId, setEditionId] = useState<string | null>(null);
  const [champs, setChamps] = useState(FORMULAIRE_VIDE);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  async function charger() {
    setChargement(true);
    const { data } = await api.get("/meta/fournisseurs");
    setFournisseurs(data);
    setChargement(false);
  }

  useEffect(() => {
    charger();
  }, []);

  function ouvrirAjout() {
    setEditionId(null);
    setChamps(FORMULAIRE_VIDE);
    setFormulaireOuvert(true);
  }

  function ouvrirModification(f: Fournisseur) {
    setEditionId(f.id);
    setChamps({
      nom: f.nom,
      contact: f.contact || "",
      telephone: f.telephone || "",
      email: f.email || "",
      delaiLivraisonJours: f.delaiLivraisonJours ? String(f.delaiLivraisonJours) : "",
      notes: f.notes || "",
    });
    setFormulaireOuvert(true);
  }

  async function handleSoumettre(e: FormEvent) {
    e.preventDefault();
    setEnvoiEnCours(true);
    const payload = {
      nom: champs.nom,
      contact: champs.contact || undefined,
      telephone: champs.telephone || undefined,
      email: champs.email || undefined,
      delaiLivraisonJours: champs.delaiLivraisonJours ? Number(champs.delaiLivraisonJours) : undefined,
      notes: champs.notes || undefined,
    };
    try {
      if (editionId) {
        await api.patch(`/meta/fournisseurs/${editionId}`, payload);
      } else {
        await api.post("/meta/fournisseurs", payload);
      }
      setFormulaireOuvert(false);
      await charger();
    } catch {
      alert("Erreur lors de l'enregistrement du fournisseur.");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  async function handleSupprimer(id: string, nom: string) {
    if (!confirm(`Supprimer le fournisseur "${nom}" ?`)) return;
    try {
      await api.delete(`/meta/fournisseurs/${id}`);
      await charger();
    } catch (err: any) {
      alert(err?.response?.data?.erreur || "Impossible de supprimer ce fournisseur.");
    }
  }

  if (chargement) return <p>Chargement...</p>;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Fournisseurs</h1>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "4px 0 0" }}>
            Contacts, délais de livraison et notes de communication
          </p>
        </div>
        <button className="primary" onClick={() => (formulaireOuvert ? setFormulaireOuvert(false) : ouvrirAjout())}>
          {formulaireOuvert ? "Annuler" : "+ Ajouter un fournisseur"}
        </button>
      </div>

      {formulaireOuvert && (
        <form onSubmit={handleSoumettre} className="card" style={{ marginBottom: "1.25rem" }}>
          <p style={{ fontSize: 13, fontWeight: 600, margin: "0 0 12px" }}>
            {editionId ? "Modifier le fournisseur" : "Nouveau fournisseur"}
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <label htmlFor="nom">Nom du fournisseur</label>
              <input id="nom" value={champs.nom} onChange={(e) => setChamps({ ...champs, nom: e.target.value })} required />
            </div>
            <div>
              <label htmlFor="contact">Personne de contact</label>
              <input id="contact" value={champs.contact} onChange={(e) => setChamps({ ...champs, contact: e.target.value })} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <label htmlFor="telephone">Téléphone</label>
              <input id="telephone" value={champs.telephone} onChange={(e) => setChamps({ ...champs, telephone: e.target.value })} />
            </div>
            <div>
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={champs.email} onChange={(e) => setChamps({ ...champs, email: e.target.value })} />
            </div>
            <div>
              <label htmlFor="delai">Délai de livraison habituel (jours)</label>
              <input id="delai" type="number" value={champs.delaiLivraisonJours} onChange={(e) => setChamps({ ...champs, delaiLivraisonJours: e.target.value })} />
            </div>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label htmlFor="notes">Notes (conditions, historique de communication...)</label>
            <textarea
              id="notes"
              rows={3}
              value={champs.notes}
              onChange={(e) => setChamps({ ...champs, notes: e.target.value })}
              style={{ width: "100%", fontFamily: "inherit", fontSize: 13, padding: 9, borderRadius: "var(--radius)", border: "1px solid var(--border-strong)" }}
            />
          </div>
          <button type="submit" className="primary" disabled={envoiEnCours}>
            {envoiEnCours ? "Enregistrement..." : "Enregistrer"}
          </button>
        </form>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
        {fournisseurs.map((f) => (
          <div key={f.id} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
              <p style={{ fontSize: 14, fontWeight: 600, margin: "0 0 6px" }}>{f.nom}</p>
            </div>
            {f.contact && <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "0 0 4px" }}>{f.contact}</p>}
            {f.telephone && <p style={{ fontSize: 12, margin: "0 0 4px" }}>📞 {f.telephone}</p>}
            {f.email && <p style={{ fontSize: 12, margin: "0 0 4px" }}>✉️ {f.email}</p>}
            {f.delaiLivraisonJours != null && (
              <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "0 0 4px" }}>
                Délai habituel : {f.delaiLivraisonJours} jours
              </p>
            )}
            {f.notes && <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "6px 0 0", fontStyle: "italic" }}>{f.notes}</p>}
            <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
              <button className="ghost" onClick={() => ouvrirModification(f)}>Modifier</button>
              <button className="ghost" onClick={() => handleSupprimer(f.id, f.nom)}>Supprimer</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
