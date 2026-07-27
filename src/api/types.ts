export type StatutStock = "OK" | "ZONE_ORANGE" | "ZONE_ROUGE";

export interface Variante {
  id: string;
  produitId: string;
  taille?: string;
  couleur?: string;
  stock: number;
}

export interface Produit {
  id: string;
  reference: string;
  nom: string;
  categorie?: string;
  categorieId: string;
  fournisseur?: string;
  fournisseurId?: string;
  prixAchat: number;
  prixVente: number;
  seuilOrange: number;
  seuilRouge: number;
  stockTotal: number;
  statutStock: StatutStock;
  variantes: Variante[];
  imageUrl?: string;
  saison?: Saison;
}

export interface Categorie {
  id: string;
  nom: string;
  trancheAge?: string;
}

export interface Fournisseur {
  id: string;
  nom: string;
  contact?: string;
  telephone?: string;
  email?: string;
  delaiLivraisonJours?: number;
  notes?: string;
}

export type Saison = "ETE" | "HIVER" | "AID" | "RENTREE" | "TOUTE_SAISON";

export type StatutCommande =
  | "EN_ATTENTE" | "A_CONFIRMER" | "CONFIRMEE" | "EN_PREPARATION"
  | "EXPEDIEE" | "LIVREE" | "ANNULEE" | "RETOURNEE";

export interface LigneCommande {
  produitId: string;
  quantite: number;
  prixUnitaire: number;
}

export interface Commande {
  id: string;
  clientId: string;
  statut: StatutCommande;
  modeLivraison: "DOMICILE" | "STOP_DESK";
  transporteur: string;
  fraisLivraison: number;
  sousTotal: number;
  total: number;
  modePaiement: string;
  lignes: LigneCommande[];
  creeLe: string;
}

export interface RapportJour {
  date: string;
  ventesSite: number;
  ventesCaisse: number;
  chiffreAffaires: number;
  beneficeEstime: number;
  commandesEnAttente: number;
  nombreVentesCaisse: number;
  nombreCommandesSite: number;
}
