// Le point d'entrée de l'application : il relie les données (api, metier) et l'affichage (ui).
// Chaque membre du groupe complète la partie de sa user story.
// Conseil : faites un « git pull » avant de modifier ce fichier, pour limiter les conflits.

import "./style.css";

// Décommentez les imports au fur et à mesure des user stories :
 import { API, obtenirJSON, envoyerJSON, ErreurHttp } from "./api/client.js";
// import { listerCategories, filtrerParCategorie, trierPlats } from "./metier/carte.js";
import { creerPanier } from "./metier/panier.js";
import { sauvegarderPanier, chargerPanier } from "./metier/stockage.js";
import * as uiCarte from "./ui/carte.js";
import * as uiPanier from "./ui/panier.js";


// ---------------------------------------------------------------------------
// L'état de l'application
// ---------------------------------------------------------------------------
 let plats = [];              // la carte complète, telle que reçue du serveur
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
    uiCarte.afficherPlats(plats, stocks);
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

  uiCarte.afficherPlats(plats, stocks);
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
// let controleur = null;
// uiCarte.champRecherche.addEventListener("input", async () => { … });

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
    panier.nombreArticles()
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


uiPanier.formulaire.addEventListener("submit", async (evenement) => {
  evenement.preventDefault();

  const lignes = panier.lignes();

  const donnees = {
    client: document.querySelector("#client").value.trim(),
    lignes: lignes.map((ligne) => ({
      platId: ligne.id,
      quantite: ligne.quantite,
    })),
  };

  if (!donnees.client || donnees.lignes.length === 0) {
    uiPanier.afficherMessage(
      "Veuillez saisir votre nom et ajouter au moins un plat.",
      "erreur"
    );
    return;
  }

  uiPanier.boutonCommander.disabled = true;

  try {
    const commande = await envoyerJSON(`${API}/commandes`, donnees);

    uiPanier.afficherMessage(
      `Commande n° ${commande.id} envoyée avec succès !`,
      "succes"
    );

    lignes.forEach((ligne) => panier.retirer(ligne.id));
    rafraichirPanier();
    uiPanier.formulaire.reset();

    } catch (erreur) {
    if (erreur instanceof ErreurHttp && erreur.statut === 400) {
      uiPanier.afficherMessage(
        erreur.message,
        "erreur",
        erreur.details
      );
    } else {
      uiPanier.afficherMessage(
        "Serveur indisponible. Veuillez réessayer plus tard.",
        "erreur"
      );
    }
  } finally {
    uiPanier.boutonCommander.disabled = false;
  }
});


// Démarrage
chargerCarte();
rafraichirPanier();