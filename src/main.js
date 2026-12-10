// Le point d'entrée de l'application : il relie les données (api, metier) et l'affichage (ui).
// Chaque membre du groupe complète la partie de sa user story.
// Conseil : faites un « git pull » avant de modifier ce fichier, pour limiter les conflits.

import "./style.css";

// Décommentez les imports au fur et à mesure des user stories :
import { API, obtenirJSON } from "./api/client.js";
// import { API, obtenirJSON, envoyerJSON, ErreurHttp } from "./api/client.js";
// import { listerCategories, filtrerParCategorie, trierPlats } from "./metier/carte.js";
// import { creerPanier } from "./metier/panier.js";
// import { sauvegarderPanier, chargerPanier } from "./metier/stockage.js";
import * as uiCarte from "./ui/carte.js";
// import * as uiPanier from "./ui/panier.js";

// ---------------------------------------------------------------------------
// L'état de l'application
// ---------------------------------------------------------------------------
let plats = []; // la carte complète, telle que reçue du serveur
let platsRecherche = null;
// let stocks = new Map();      // id → quantité (US-08)
const panier = creerPanier();

chargerPanier().forEach((ligne) => {
  for (let i = 0; i < ligne.quantite; i++) {
    panier.ajouter(ligne);
  }
});

// ---------------------------------------------------------------------------
// US-04 et US-05 : charger la carte
// ---------------------------------------------------------------------------
let enChargement = false;

async function chargerCarte() {
  if (enChargement) return;
  enChargement = true;
  uiCarte.afficherChargement();

  try {
    plats = await obtenirJSON(`${API}/plats`);
    uiCarte.effacerEtat();

    // US-06 : remplir aussi la liste des catégories
    const categories = listerCategories(plats);
    uiCarte.remplirCategories(categories);

    // Afficher les plats selon la catégorie sélectionnée
    rafraichirCarte();

    // US-08 : sans await, la carte s'affiche tout de suite
    chargerStocks();
  } catch (erreur) {
    uiCarte.afficherErreur(
      erreur.message || "Impossible de charger la carte.",
      chargerCarte,
    );
  } finally {
    enChargement = false;
  }
}

//(US-06 : remplir aussi la liste des catégories)

//(US-08 : sans await, la carte s'affiche tout de suite)
const stocks = new Map(); // id → quantité (US-08)

// ---------------------------------------------------------------------------
// US-06 et US-07 : réafficher selon le filtre et le tri choisis
// ---------------------------------------------------------------------------
function rafraichirCarte() {
  const categorie = uiCarte.selectCategorie.value;
  const critere = uiCarte.selectTri.value;

  const platsAAfficher = platsRecherche ?? plats;
  const platsFiltres = filtrerParCategorie(platsAAfficher, categorie);
  const platsTries = trierPlats(platsFiltres, critere);

  uiCarte.afficherPlats(platsTries, stocks);
}

uiCarte.selectCategorie.addEventListener("change", rafraichirCarte);
uiCarte.selectTri.addEventListener("change", rafraichirCarte);

async function chargerStocks() {
  const resultats = await Promise.allSettled(
    plats.map((plat) => obtenirJSON(`${API}/stock/${plat.id}`)),
  );

  stocks.clear();

  resultats.forEach((resultat, index) => {
    const plat = plats[index];
    if (resultat.status === "fulfilled") {
      const quantite = resultat.value.stock ?? resultat.value.quantite;
      stocks.set(plat.id, quantite);
    }
  });

  rafraichirCarte();
}

// ---------------------------------------------------------------------------
// US-06 et US-07 : réafficher selon le filtre et le tri choisis
// ---------------------------------------------------------------------------
// function rafraichirCarte() {
//   const categorie = uiCarte.selectCategorie.value;
//   const critere = uiCarte.selectTri.value;
//   …filtrer, puis trier, puis afficher
// }
// uiCarte.selectCategorie.addEventListener("change", rafraichirCarte);
// uiCarte.selectTri.addEventListener("change", rafraichirCarte);

// ---------------------------------------------------------------------------
// US-08 : charger les stocks de tous les plats en même temps
// ---------------------------------------------------------------------------
// async function chargerStocks() {
//   const resultats = await Promise.allSettled(plats.map((p) => obtenirJSON(`${API}/stock/${p.id}`)));
//   …remplir stocks avec les résultats "fulfilled", puis rafraichirCarte()
// }

// ---------------------------------------------------------------------------
// US-09 et US-10 : la recherche
// ---------------------------------------------------------------------------
let controleurRecherche = null;

async function rechercherPlats(terme) {
  // US-10 : annuler la recherche précédente si elle existe.
  if (controleurRecherche) {
    controleurRecherche.abort();
  }

  controleurRecherche = null;

  if (terme.length < 2) {
    platsRecherche = null;
    uiCarte.effacerEtat();
    rafraichirCarte();
    return;
  }

  // Créer un nouveau contrôleur pour cette recherche.
  const nouveauControleur = new AbortController();
  controleurRecherche = nouveauControleur;

  try {
    const reponse = await obtenirJSON(
      `${API}/recherche?q=${encodeURIComponent(terme)}`,
      { signal: nouveauControleur.signal },
    );

    const idsTrouves = new Set(
      reponse.resultats.map((resultat) => resultat.id),
    );

    platsRecherche = plats.filter((plat) => idsTrouves.has(plat.id));

    uiCarte.effacerEtat();
    rafraichirCarte();
  } catch (erreur) {
    // Ne pas afficher d'erreur lorsqu'une recherche est annulée.
    if (erreur.name !== "AbortError") {
      uiCarte.afficherErreur(
        erreur.message || "Impossible d'effectuer la recherche.",
        () => rechercherPlats(terme),
      );
    }
  } finally {
    if (controleurRecherche === nouveauControleur) {
      controleurRecherche = null;
    }
  }
}

uiCarte.champRecherche.addEventListener("input", () => {
  rechercherPlats(uiCarte.champRecherche.value.trim());
});

// ---------------------------------------------------------------------------
// US-11 : ajouter un plat au panier
uiCarte.liste.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest("button[data-id]");

  if (!bouton) return;

  const plat = plats.find((p) => p.id === bouton.dataset.id);

  if (!plat) return;

  panier.ajouter(plat);
  rafraichirPanier();
});

// US-12 : afficher et gérer le panier

function rafraichirPanier() {
  sauvegarderPanier(panier.lignes());

  uiPanier.afficherPanier(
    panier.lignes(),
    panier.total(),
    panier.nombreArticles(),
  );
}

uiPanier.listeLignes.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest("button[data-action]");

  if (!bouton) return;

  const id = bouton.dataset.id;
  const action = bouton.dataset.action;

  const ligne = panier.lignes().find((element) => element.id === id);

  if (!ligne) return;

  if (action === "plus") {
    panier.changerQuantite(id, ligne.quantite + 1);
  }

  if (action === "moins") {
    panier.changerQuantite(id, ligne.quantite - 1);
  }

  if (action === "supprimer") {
    panier.retirer(id);
  }

  rafraichirPanier();
});
// US-13 : sauvegarder après chaque changement
// ---------------------------------------------------------------------------
// function rafraichirPanier() { … }
// uiPanier.listeLignes.addEventListener("click", (evenement) => { … });

// ---------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------
// chargerCarte();
// rafraichirPanier();

// ---------------------------------------------------------------------------
// Démarrage
chargerCarte();
