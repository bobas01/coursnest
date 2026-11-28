// Un décorateur est une fonction. Nom('Robot') renvoie le décorateur appliqué à la classe.
export function Nom(valeur: string) {
  return function (cible: Function): void {
    // TODO : ajoute la propriété nom à la classe. Indice : Object.assign(cible, { nom: valeur });
  };
}

@Nom('Robot')
export class Machine {}
