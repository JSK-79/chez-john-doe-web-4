// L'affichage de la carte : ce fichier construit le HTML des plats.
import { formaterPrix } from "../metier/carte.js";

// Les éléments de la page (voir index.html). (Fournis.)
export const liste = document.querySelector("#liste-plats");
export const zoneEtat = document.querySelector("#etat-carte");
export const champRecherche = document.querySelector("#recherche");
export const selectCategorie = document.querySelector("#filtre-categorie");
export const selectTri = document.querySelector("#tri");

// ---------------------------------------------------------------------------
// US-04 et US-08 : afficherPlats(plats, stocks = new Map())
//   - Utilisez formaterPrix (metier/carte.js).
//   - Si plats est vide : affichez « Aucun plat trouvé » (US-09).
//   - US-08 : stocks est une Map id → quantite (ou undefined si le stock n'a pas pu être chargé).
// ---------------------------------------------------------------------------
export function afficherPlats(plats, stocks = new Map()) {
  liste.innerHTML = "";

  if (plats.length === 0) {
    liste.innerHTML = `<li class="plat">Aucun plat trouvé</li>`;
    return;
  }

  for (const plat of plats) {
    const { id, nom, categorie, prix } = plat;
    const quantite = stocks.get(id);
    const estEpuise = quantite === 0;

    let texteStock = `${quantite} disponibles`;
    if (estEpuise) {
      texteStock = "Épuisé";
    } else if (quantite === undefined) {
      texteStock = "Stock inconnu";
    }

    const li = document.createElement("li");
    li.className = estEpuise ? "plat plat--epuise" : "plat";

    li.innerHTML = `
      <h3 class="plat__nom">${nom}</h3>
      <span class="plat__categorie">${categorie}</span>
      <span class="plat__prix">${formaterPrix(prix)}</span>
      <span class="plat__stock">${texteStock}</span>
      <button type="button" data-id="${id}" ${estEpuise ? "disabled" : ""}>Ajouter</button>
    `;

    liste.appendChild(li);
  }
}

// ---------------------------------------------------------------------------
// US-05 : afficherChargement() / afficherErreur(message, reessayer) / effacerEtat()
// ---------------------------------------------------------------------------
export function afficherChargement() {
  zoneEtat.classList.remove("etat--erreur");
  zoneEtat.textContent = "Chargement…";
}

export function afficherErreur(message, reessayer) {
  zoneEtat.classList.add("etat--erreur");
  zoneEtat.innerHTML = "";

  const texte = document.createElement("span");
  texte.textContent = `${message} `;

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Réessayer";
  bouton.addEventListener("click", reessayer);

  zoneEtat.append(texte, bouton);
}

export function effacerEtat() {
  zoneEtat.classList.remove("etat--erreur");
  zoneEtat.innerHTML = "";
}

// ---------------------------------------------------------------------------
// US-06 : remplirCategories(categories)
//   Ajoute une <option value="…"> par catégorie dans selectCategorie
//   (l'option « Toutes les catégories » est déjà dans le HTML).
//
export function remplirCategories(categories) {
  // Supprimer les anciennes catégories pour éviter les doublons.
  selectCategorie
    .querySelectorAll("option:not(:first-child)")
    .forEach((option) => {
      option.remove();
    });

  // Ajouter une option pour chaque catégorie.
  for (const categorie of categories) {
    const option = document.createElement("option");
    option.value = categorie;
    option.textContent = categorie;
    selectCategorie.appendChild(option);
  }
}
