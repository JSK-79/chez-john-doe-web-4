
// Le panier du client.
// Règle : ce fichier ne touche PAS au DOM.

export function creerPanier() {
  const contenu = new Map();

  return {
    ajouter(plat) {
      const ligne = contenu.get(plat.id);

      if (ligne) {
        contenu.set(plat.id, {
          ...ligne,
          quantite: ligne.quantite + 1
        });
      } else {
        contenu.set(plat.id, {
          id: plat.id,
          nom: plat.nom,
          prix: plat.prix,
          quantite: 1
        });
      }
    },

    lignes() {
      return [...contenu.values()];
    },

    changerQuantite(id, quantite) {
      const ligne = contenu.get(id);

      if (!ligne) return;

      if (quantite <= 0) {
        contenu.delete(id);
      } else {
        contenu.set(id, {
          ...ligne,
          quantite
        });
      }
    },

    retirer(id) {
      contenu.delete(id);
    },

    total() {
      return this.lignes().reduce(
        (somme, ligne) => somme + ligne.prix * ligne.quantite,
        0
      );
    },

    nombreArticles() {
      return this.lignes().reduce(
        (somme, ligne) => somme + ligne.quantite,
        0
      );
    }
  };
}
