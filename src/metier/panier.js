// Le panier du client.
// Règle : ce fichier ne touche PAS au DOM.

export function creerPanier() {
  // La Map est privée grâce à la closure.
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
    }
  };
}

