// L'affichage du panier et de la commande.

export const listeLignes = document.querySelector("#lignes-panier");
export const zoneTotal = document.querySelector("#total-panier");
export const compteur = document.querySelector("#compteur-panier");
export const formulaire = document.querySelector("#form-commande");
export const boutonCommander = document.querySelector("#bouton-commander");
export const zoneMessage = document.querySelector("#message-commande");

// Formater un prix en FCFA.
function formaterPrix(prix) {
  return `${new Intl.NumberFormat("fr-FR").format(prix)} FCFA`;
}

// US-12 : afficher le panier.
export function afficherPanier(lignes, total, nombreArticles) {
  listeLignes.innerHTML = "";

  lignes.forEach((ligne) => {
    const element = document.createElement("li");
    element.className = "ligne";

    const nom = document.createElement("span");
    nom.className = "ligne__nom";
    nom.textContent = ligne.nom;

    const boutonMoins = document.createElement("button");
    boutonMoins.className = "bouton-secondaire";
    boutonMoins.dataset.action = "moins";
    boutonMoins.dataset.id = ligne.id;
    boutonMoins.textContent = "−";

    const quantite = document.createElement("span");
    quantite.className = "ligne__quantite";
    quantite.textContent = ligne.quantite;

    const boutonPlus = document.createElement("button");
    boutonPlus.className = "bouton-secondaire";
    boutonPlus.dataset.action = "plus";
    boutonPlus.dataset.id = ligne.id;
    boutonPlus.textContent = "+";

    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.className = "bouton-secondaire";
    boutonSupprimer.dataset.action = "supprimer";
    boutonSupprimer.dataset.id = ligne.id;
    boutonSupprimer.textContent = "✕";

    element.append(
      nom,
      boutonMoins,
      quantite,
      boutonPlus,
      boutonSupprimer
    );

    listeLignes.appendChild(element);
  });

  zoneTotal.textContent = formaterPrix(total);
  compteur.textContent = nombreArticles;
}

// ---------------------------------------------------------------------------
// US-14 et US-15 : afficherMessage(texte, type, details = [])
//   - type vaut "succes" ou "erreur" : ajoutez la classe "message--succes" ou "message--erreur" ;
//   - si details n'est pas vide, affichez-les dans une liste <ul> (US-15).
//

export function afficherMessage(texte, type, details = []) {
  zoneMessage.innerHTML = "";
  zoneMessage.className = `message message--${type}`;

  const paragraphe = document.createElement("p");
  paragraphe.textContent = texte;
  zoneMessage.appendChild(paragraphe);

  if (details.length > 0) {
    const liste = document.createElement("ul");

    details.forEach((detail) => {
      const element = document.createElement("li");
      element.textContent = detail;
      liste.appendChild(element);
    });

    zoneMessage.appendChild(liste);
  }
}
