// L'affichage de la carte : ce fichier construit le HTML des plats.
    import { formaterPrix } from "../metier/carte.js";
// Les éléments de la page (voir index.html). (Fournis.)
export const liste = document.querySelector("#liste-plats");
export const zoneEtat = document.querySelector("#etat-carte");
export const champRecherche = document.querySelector("#recherche");
export const selectCategorie = document.querySelector("#filtre-categorie");
export const selectTri = document.querySelector("#tri");

// ---------------------------------------------------------------------------
// US-04 : afficherPlats(plats, stocks = new Map())
    export function afficherPlats(plats) {
  // 1. On vide la liste HTML pour repartir au propre
  liste.innerHTML = "";

  // 2. On parcourt chaque plat du tableau reçu
  for (const plat of plats) {
    // 3. On extrait les infos du plat par destructuration
    const { id, nom, categorie, prix } = plat;

    // 4. On crée la balise <li> avec la classe CSS du kit
    const li = document.createElement("li");
    li.className = "plat";

    // 5. On remplit son intérieur en suivant exactement
    li.innerHTML = `
      <h3 class="plat__nom">${nom}</h3>
      <span class="plat__categorie">${categorie}</span>
      <span class="plat__prix">${formaterPrix(prix)}</span>
      <span class="plat__stock"></span>
      <button type="button" data-id="${id}">Ajouter</button>
    `;

    // 6. On ajoute ce <li> dans la page (<ul id="liste-plats">)
    liste.appendChild(li);
  }
}
//   - Utilisez formaterPrix (metier/carte.js).
//   - Si plats est vide : affichez « Aucun plat trouvé » (US-09).
//
//   US-08 : stocks est une Map id → quantite (ou undefined si le stock n'a pas pu être chargé).
//     quantite === 0     → texte « Épuisé », classe "plat--epuise" sur le <li>, bouton disabled
//     quantite inconnue  → texte « Stock inconnu »   (pensez à ??)
//     sinon              → texte « 12 disponibles »
//
// export function afficherPlats(plats, stocks = new Map()) { … }

// ---------------------------------------------------------------------------
// US-05 : afficherChargement() / afficherErreur(message, reessayer) / effacerEtat()
//   - afficherChargement : écrit « Chargement… » dans zoneEtat.
//   - afficherErreur : écrit le message dans zoneEtat (ajoutez la classe "etat--erreur")
//     et un bouton « Réessayer » qui appelle la fonction reessayer au clic.
//   - effacerEtat : vide zoneEtat et retire la classe "etat--erreur".
//
// export function afficherChargement() { … }
// export function afficherErreur(message, reessayer) { … }
// export function effacerEtat() { … }

// ---------------------------------------------------------------------------
// US-06 : remplirCategories(categories)
//   Ajoute une <option value="…"> par catégorie dans selectCategorie
//   (l'option « Toutes les catégories » est déjà dans le HTML).
//
// export function remplirCategories(categories) { … }
