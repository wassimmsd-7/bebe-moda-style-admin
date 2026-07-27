import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api, API_URL } from "../api/client";
import type { Produit, Categorie, Fournisseur } from "../api/types";

function formatDA(montant: number) {
  return `${montant.toLocaleString("fr-FR")} DA`;
}

function badgeStatut(statut: Produit["statutStock"]) {
  if (statut === "ZONE_ROUGE") return <span className="badge rouge">Zone rouge</span>;
  if (statut === "ZONE_ORANGE") return <span className="badge orange">Zone orange</span>;
  return <span className="badge ok">OK</span>;
}

interface VarianteFormulaire {
  id?: string; // présent uniquement pour une variante déjà existante (mode modification)
  couleur: string;
  taille: string;
  stock: number;
}

const FORMULAIRE_VIDE = {
  reference: "",
  nom: "",
  categorieId: "",
  fournisseurId: "",
  prixAchat: "",
  prixVente: "",
  seuilOrange: "10",
  seuilRouge: "4",
  saison: "",
};

export function Produits() {
  const [produits, setProduits] = useState<Produit[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [produitEnEditionId, setProduitEnEditionId] = useState<string | null>(null);

  const [champs, setChamps] = useState(FORMULAIRE_VIDE);
  const [variantes, setVariantes] = useState<VarianteFormulaire[]>([{ couleur: "", taille: "", stock: 0 }]);
  const [variantesOriginales, setVariantesOriginales] = useState<Record<string, number>>({});
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  async function chargerDonnees() {
    setChargement(true);
    try {
      const [produitsRes, categoriesRes, fournisseursRes] = await Promise.all([
        api.get("/produits"),
        api.get("/meta/categories"),
        api.get("/meta/fournisseurs"),
      ]);
      setProduits(produitsRes.data);
      setCategories(categoriesRes.data);
      setFournisseurs(fournisseursRes.data);
    } catch {
      setErreur("Impossible de charger les produits. Vérifie que l'API tourne sur http://localhost:3000.");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    chargerDonnees();
  }, []);

  function ajouterLigneVariante() {
    setVariantes([...variantes, { couleur: "", taille: "", stock: 0 }]);
  }

  function supprimerLigneVariante(index: number) {
    setVariantes(variantes.filter((_, i) => i !== index));
  }

  function majVariante(index: number, champ: "couleur" | "taille" | "stock", valeur: string) {
    setVariantes(
      variantes.map((v, i) =>
        i === index ? { ...v, [champ]: champ === "stock" ? Number(valeur) : valeur } : v
      )
    );
  }

  function ouvrirAjout() {
    setProduitEnEditionId(null);
    setChamps(FORMULAIRE_VIDE);
    setVariantes([{ couleur: "", taille: "", stock: 0 }]);
    setVariantesOriginales({});
    setFormulaireOuvert(true);
  }

  function ouvrirModification(p: Produit) {
    setProduitEnEditionId(p.id);
    setChamps({
      reference: p.reference,
      nom: p.nom,
      categorieId: p.categorieId,
      fournisseurId: p.fournisseurId || "",
      prixAchat: String(p.prixAchat),
      prixVente: String(p.prixVente),
      seuilOrange: String(p.seuilOrange),
      seuilRouge: String(p.seuilRouge),
      saison: p.saison || "",
    });
    setVariantes(p.variantes.map((v) => ({ id: v.id, couleur: v.couleur || "", taille: v.taille || "", stock: v.stock })));
    setVariantesOriginales(Object.fromEntries(p.variantes.map((v) => [v.id, v.stock])));
    setFormulaireOuvert(true);
  }

  function fermerFormulaire() {
    setFormulaireOuvert(false);
    setProduitEnEditionId(null);
  }

  async function handleSoumettre(e: FormEvent) {
    e.preventDefault();
    setEnvoiEnCours(true);
    try {
      const payloadBase = {
        reference: champs.reference,
        nom: champs.nom,
        categorieId: champs.categorieId,
        fournisseurId: champs.fournisseurId || undefined,
        prixAchat: Number(champs.prixAchat) || 0,
        prixVente: Number(champs.prixVente),
        seuilOrange: Number(champs.seuilOrange),
        seuilRouge: Number(champs.seuilRouge),
        saison: champs.saison || undefined,
      };

      if (produitEnEditionId) {
        // Modification d'un produit existant
        await api.patch(`/produits/${produitEnEditionId}`, payloadBase);

        // Pour chaque variante existante dont le stock a changé, on passe par un
        // mouvement de stock (ajustement) pour garder un historique cohérent.
        for (const v of variantes) {
          if (!v.id) continue;
          const stockInitial = variantesOriginales[v.id];
          if (stockInitial !== undefined && stockInitial !== v.stock) {
            await api.post("/stock/mouvements", {
              produitId: produitEnEditionId,
              varianteId: v.id,
              type: "AJUSTEMENT",
              quantite: v.stock,
              motif: "Ajustement depuis le panel admin (modification produit)",
            });
          }
        }
      } else {
        // Création d'un nouveau produit
        await api.post("/produits", {
          ...payloadBase,
          variantes: variantes.map((v) => ({
            couleur: v.couleur || undefined,
            taille: v.taille || undefined,
            stock: v.stock,
          })),
        });
      }

      fermerFormulaire();
      await chargerDonnees();
    } catch {
      alert("Erreur lors de l'enregistrement. Vérifie que tous les champs obligatoires sont remplis.");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  async function handleSupprimer(id: string, nomProduit: string) {
    if (!confirm(`Désactiver "${nomProduit}" ? Il n'apparaîtra plus sur le site.`)) return;
    await api.delete(`/produits/${id}`);
    await chargerDonnees();
  }

  if (chargement) return <p>Chargement...</p>;
  if (erreur) return <p style={{ color: "var(--red)" }}>{erreur}</p>;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Produits</h1>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "4px 0 0" }}>
            {produits.length} produit(s) au catalogue
          </p>
        </div>
        <button className="primary" onClick={() => (formulaireOuvert ? fermerFormulaire() : ouvrirAjout())}>
          {formulaireOuvert ? "Annuler" : "+ Ajouter un produit"}
        </button>
      </div>

      {formulaireOuvert && (
        <form onSubmit={handleSoumettre} className="card" style={{ marginBottom: "1.25rem" }}>
          <p style={{ fontSize: 13, fontWeight: 600, margin: "0 0 12px" }}>
            {produitEnEditionId ? "Modifier le produit" : "Nouveau produit"}
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 12, marginBottom: 12 }}>
            <div>
              <label htmlFor="reference">Référence (identifiant)</label>
              <input
                id="reference"
                value={champs.reference}
                onChange={(e) => setChamps({ ...champs, reference: e.target.value })}
                required
              />
            </div>
            <div>
              <label htmlFor="nom">Nom du produit</label>
              <input
                id="nom"
                value={champs.nom}
                onChange={(e) => setChamps({ ...champs, nom: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <label htmlFor="categorie">Catégorie</label>
              <select
                id="categorie"
                value={champs.categorieId}
                onChange={(e) => setChamps({ ...champs, categorieId: e.target.value })}
                required
              >
                <option value="">Choisir une catégorie</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.nom}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fournisseur">Fournisseur (optionnel)</label>
              <select
                id="fournisseur"
                value={champs.fournisseurId}
                onChange={(e) => setChamps({ ...champs, fournisseurId: e.target.value })}
              >
                <option value="">Non spécifié</option>
                {fournisseurs.map((f) => (
                  <option key={f.id} value={f.id}>{f.nom}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 12 }}>
            <div>
              <label htmlFor="prixAchat">Prix d'achat (DA)</label>
              <input
                id="prixAchat"
                type="number"
                value={champs.prixAchat}
                onChange={(e) => setChamps({ ...champs, prixAchat: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="prixVente">Prix de vente (DA)</label>
              <input
                id="prixVente"
                type="number"
                value={champs.prixVente}
                onChange={(e) => setChamps({ ...champs, prixVente: e.target.value })}
                required
              />
            </div>
            <div>
              <label htmlFor="seuilOrange">Seuil zone orange</label>
              <input
                id="seuilOrange"
                type="number"
                value={champs.seuilOrange}
                onChange={(e) => setChamps({ ...champs, seuilOrange: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="seuilRouge">Seuil zone rouge</label>
              <input
                id="seuilRouge"
                type="number"
                value={champs.seuilRouge}
                onChange={(e) => setChamps({ ...champs, seuilRouge: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="saison">Saison</label>
              <select id="saison" value={champs.saison} onChange={(e) => setChamps({ ...champs, saison: e.target.value })}>
                <option value="">Non définie</option>
                <option value="HIVER">Hiver</option>
                <option value="ETE">Été</option>
                <option value="AID">Aïd</option>
                <option value="RENTREE">Rentrée scolaire</option>
                <option value="TOUTE_SAISON">Toute saison</option>
              </select>
            </div>
          </div>

          <label>
            Variantes (taille / couleur / quantité en stock)
            {produitEnEditionId && (
              <span style={{ fontWeight: 400, color: "var(--text-muted)" }}> — modifie directement la quantité ici</span>
            )}
          </label>
          {variantes.map((v, i) => (
            <div key={v.id || i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 8, marginBottom: 8 }}>
              <input
                placeholder="Couleur"
                value={v.couleur}
                onChange={(e) => majVariante(i, "couleur", e.target.value)}
              />
              <input
                placeholder="Taille"
                value={v.taille}
                onChange={(e) => majVariante(i, "taille", e.target.value)}
              />
              <input
                type="number"
                placeholder="Quantité"
                value={v.stock}
                onChange={(e) => majVariante(i, "stock", e.target.value)}
              />
              {!produitEnEditionId && (
                <button type="button" className="ghost" onClick={() => supprimerLigneVariante(i)} disabled={variantes.length === 1}>
                  Retirer
                </button>
              )}
            </div>
          ))}
          {!produitEnEditionId && (
            <button type="button" className="ghost" onClick={ajouterLigneVariante} style={{ marginBottom: 16 }}>
              + Ajouter une variante
            </button>
          )}

          <div style={{ display: "flex", gap: 8, marginTop: produitEnEditionId ? 16 : 0 }}>
            <button type="submit" className="primary" disabled={envoiEnCours}>
              {envoiEnCours ? "Enregistrement..." : produitEnEditionId ? "Enregistrer les modifications" : "Enregistrer le produit"}
            </button>
            <button type="button" className="ghost" onClick={fermerFormulaire}>
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Référence</th>
              <th>Nom</th>
              <th>Catégorie</th>
              <th>Prix de vente</th>
              <th>Stock</th>
              <th>Statut</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {produits.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.imageUrl ? (
                    <img
                      src={`${API_URL}${p.imageUrl}`}
                      alt={p.nom}
                      style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 6, border: "1px solid var(--border)" }}
                    />
                  ) : (
                    <div style={{ width: 40, height: 40, borderRadius: 6, background: "var(--surface-2)" }} />
                  )}
                </td>
                <td>{p.reference}</td>
                <td>{p.nom}</td>
                <td>{p.categorie}</td>
                <td>{formatDA(p.prixVente)}</td>
                <td>{p.stockTotal}</td>
                <td>{badgeStatut(p.statutStock)}</td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button className="ghost" onClick={() => ouvrirModification(p)}>
                    Modifier
                  </button>
                  <button className="ghost" onClick={() => handleSupprimer(p.id, p.nom)}>
                    Désactiver
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

