import { CheckResult, ExerciseFile, Lesson } from '../models/lesson.model';
import { asRecord, requestJson } from './http-helpers';

const CH0 = '0. Bases JS & TypeScript';

// Compte les tests réussis dans la sortie de Vitest (ex : "Tests  3 passed (3)").
function countPassedTests(output: string): number {
  const match = output.match(/Tests\s+(?:\d+ failed \| )?(\d+) passed/);
  return Number(match?.[1] ?? 0);
}

// Lance les tests du dossier src/sandbox (via le playground, route /test).
async function verifierTests(minimum: number): Promise<CheckResult[]> {
  const res = await requestJson('http://localhost:3001/test', 'POST');
  const body = asRecord(res.json);
  const ok = body?.['ok'] === true;
  const output = String(body?.['output'] ?? res.text ?? '');
  const passed = countPassedTests(output);
  return [
    {
      label: 'Tous les tests réussissent',
      passed: ok,
      detail: ok ? 'OK.' : 'Des tests échouent. Regarde la sortie de Vitest dans la console.',
    },
    {
      label: `Au moins ${minimum} tests réussissent`,
      passed: passed >= minimum,
      detail: `Tests réussis : ${passed}.`,
    },
  ];
}

// Fichier obligatoire : app.module.ts importe SandboxModule depuis src/sandbox.
const SANDBOX_MODULE: ExerciseFile = {
  path: 'sandbox.module.ts',
  content: `import { Module } from '@nestjs/common';

@Module({})
export class SandboxModule {}
`,
};

export const LESSONS_PART_0: Lesson[] = [
  // =========================================================================
  // 1. VARIABLES, TYPES ET CONDITIONS
  // =========================================================================
  {
    id: 'js-01-variables',
    number: 1,
    chapter: CH0,
    title: 'Variables, types et conditions',
    subtitle: 'Stocker des valeurs et écrire un texte avec une template string',
    duration: '6 min',
    concept: {
      intro: "Ce chapitre est un prérequis : si tu connais déjà JavaScript et TypeScript, passe directement au chapitre 1. Une variable stocke une valeur pour la réutiliser. const déclare une variable qu’on ne réassigne pas, let une variable qui peut changer. TypeScript attache un type à chaque valeur : string (texte), number (nombre), boolean (vrai ou faux). Un texte peut insérer une valeur calculée : c’est une template string, écrite entre backticks.",
      keyPoints: [
        "const nom = 'Ada'; crée une variable qu’on ne peut plus réassigner.",
        "let total = 0; crée une variable qu’on peut modifier ensuite (total = 10;).",
        "const age: number = 36; : le : number indique le type attendu, TypeScript le vérifie.",
        "if (age >= 18) { ... } else { ... } choisit quel bloc de code s’exécute.",
      ],
    },
    vocabulary: [
      { term: 'const', definition: "Déclare une variable dont la valeur ne peut pas être réassignée." },
      { term: 'let', definition: "Déclare une variable dont la valeur peut changer plus tard." },
      { term: 'string / number / boolean', definition: "Les trois types de base : un texte, un nombre, ou vrai/faux." },
      { term: 'Template string', definition: "Texte écrit entre backticks qui insère une valeur avec la syntaxe ${valeur}." },
      { term: 'Opérateur de comparaison', definition: "Symbole qui compare deux valeurs (>=, <, ===) et renvoie true ou false." },
      { term: 'Condition (if / else)', definition: "Test qui choisit le bloc de code à exécuter selon qu’il est vrai ou faux." },
    ],
    syntaxExample: {
      title: 'Exemple avec d’autres noms (un panier) :',
      code: `export function resumePanier(articles: number, prixUnitaire: number): string {
  const total = articles * prixUnitaire;
  return \`Panier : \${articles} article(s), total \${total} €\`;
}`,
    },
    mission: {
      summary: "Complète les trois fonctions de profil.ts : un texte avec une template string, une condition qui renvoie un booléen, et une remise avec un if.",
      steps: [
        "Ouvre profil.ts. Dans resumeProfil, remplace return ''; par : return `${nom} a ${age} ans`;",
        "Dans estMajeur, remplace return false; par : return age >= 18;",
        "Dans prixAvecRemise, ajoute avant le return un if : si prix >= 100, alors total = prix / 2;",
        "Clique sur « Exécuter & Vérifier » (ou Ctrl+S). Les trois tests doivent réussir.",
      ],
    },
    hints: [
      "Une template string commence et finit par un backtick, et insère une variable avec ${nom}.",
      "age >= 18 renvoie true ou false : c’est exactement ce que demande estMajeur.",
      "Dans prixAvecRemise, let total = prix; peut être modifié : total = prix / 2; se place à l’intérieur du if.",
    ],
    starterFiles: [
      {
        path: 'profil.ts',
        content: `// Exercice : variables, types et conditions

// TODO : renvoie une phrase du type « Ada a 36 ans » avec une template string
export function resumeProfil(nom: string, age: number): string {
  return '';
}

// TODO : renvoie true si age est supérieur ou égal à 18
export function estMajeur(age: number): boolean {
  return false;
}

// TODO : si prix >= 100, la remise est de 50 % (total = prix / 2)
export function prixAvecRemise(prix: number): number {
  let total = prix;
  return total;
}
`,
      },
      {
        path: 'profil.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { resumeProfil, estMajeur, prixAvecRemise } from './profil.js';

describe('profil', () => {
  it('resumeProfil écrit le nom et l’âge', () => {
    expect(resumeProfil('Ada', 36)).toBe('Ada a 36 ans');
  });

  it('estMajeur est vrai à partir de 18 ans', () => {
    expect(estMajeur(18)).toBe(true);
    expect(estMajeur(17)).toBe(false);
  });

  it('prixAvecRemise applique 50 % à partir de 100', () => {
    expect(prixAvecRemise(200)).toBe(100);
    expect(prixAvecRemise(50)).toBe(50);
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    solutionFiles: [
      {
        path: 'profil.ts',
        content: `export function resumeProfil(nom: string, age: number): string {
  return \`\${nom} a \${age} ans\`;
}

export function estMajeur(age: number): boolean {
  return age >= 18;
}

export function prixAvecRemise(prix: number): number {
  let total = prix;
  if (prix >= 100) {
    total = prix / 2;
  }
  return total;
}
`,
      },
      {
        path: 'profil.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { resumeProfil, estMajeur, prixAvecRemise } from './profil.js';

describe('profil', () => {
  it('resumeProfil écrit le nom et l’âge', () => {
    expect(resumeProfil('Ada', 36)).toBe('Ada a 36 ans');
  });

  it('estMajeur est vrai à partir de 18 ans', () => {
    expect(estMajeur(18)).toBe(true);
    expect(estMajeur(17)).toBe(false);
  });

  it('prixAvecRemise applique 50 % à partir de 100', () => {
    expect(prixAvecRemise(200)).toBe(100);
    expect(prixAvecRemise(50)).toBe(50);
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    runChecks: () => verifierTests(3),
  },

  // =========================================================================
  // 2. FONCTIONS ET FONCTIONS FLÉCHÉES
  // =========================================================================
  {
    id: 'js-02-fonctions',
    number: 2,
    chapter: CH0,
    title: 'Fonctions et fonctions fléchées',
    subtitle: 'Recevoir des paramètres, renvoyer un résultat',
    duration: '6 min',
    concept: {
      intro: "Une fonction regroupe du code réutilisable. Elle reçoit des paramètres (les entrées), fait un calcul et renvoie un résultat avec return. Il existe deux écritures : la déclaration function nom() { ... } et la fonction fléchée const nom = () => ... . Dans les deux cas, export devant la fonction permet de l’utiliser depuis un autre fichier.",
      keyPoints: [
        "function carre(n: number): number { return n * n; } : déclaration classique.",
        "const carre = (n: number): number => n * n; : fonction fléchée. Avec une seule expression, return est implicite.",
        "Un paramètre peut avoir une valeur par défaut : (nom = 'inconnu').",
        ": number après les parenthèses indique le type de la valeur renvoyée.",
      ],
    },
    vocabulary: [
      { term: 'Fonction', definition: "Bloc de code réutilisable qui peut recevoir des paramètres et renvoyer une valeur." },
      { term: 'Paramètre', definition: "Variable attendue par la fonction, écrite entre parenthèses : (n: number)." },
      { term: 'return', definition: "Renvoie une valeur à l’appelant et arrête la fonction." },
      { term: 'Fonction fléchée', definition: "Écriture courte : (a, b) => a + b." },
      { term: 'Valeur par défaut', definition: "Valeur utilisée si le paramètre n’est pas fourni : (taux = 0.2)." },
      { term: 'export', definition: "Rend une fonction utilisable depuis les autres fichiers." },
    ],
    syntaxExample: {
      title: 'Exemple avec d’autres noms (un calcul de TVA) :',
      code: `export function ttc(prixHT: number, taux = 0.2): number {
  return prixHT * (1 + taux);
}

export const doubler = (n: number): number => n * 2;`,
    },
    mission: {
      summary: "Écris trois fonctions dans fonctions.ts : une déclaration classique, une fonction fléchée qui renvoie un booléen, et une fonction fléchée avec une valeur par défaut.",
      steps: [
        "Ouvre fonctions.ts. Dans aire, remplace return 0; par return largeur * hauteur;",
        "Dans estPair (fonction fléchée), remplace return false; par return n % 2 === 0;",
        "Dans saluer, remplace return ''; par un texte qui contient nom : « Bonjour » suivi du nom et de « ! ».",
        "Clique sur « Exécuter & Vérifier ». Les trois tests doivent réussir.",
      ],
    },
    hints: [
      "% donne le reste d’une division : 4 % 2 vaut 0, 7 % 2 vaut 1.",
      "Pour saluer, une template string fait l’affaire : `Bonjour ${nom} !`.",
      "Le paramètre nom = 'inconnu' remplace automatiquement la valeur quand on appelle saluer() sans argument.",
    ],
    starterFiles: [
      {
        path: 'fonctions.ts',
        content: `// Exercice : déclarer et écrire des fonctions

// TODO : renvoie largeur * hauteur
export function aire(largeur: number, hauteur: number): number {
  return 0;
}

// TODO : renvoie true si n est pair (le reste de n divisé par 2 vaut 0)
export const estPair = (n: number): boolean => {
  return false;
};

// TODO : renvoie « Bonjour <nom> ! » (nom vaut 'inconnu' si rien n’est fourni)
export const saluer = (nom = 'inconnu'): string => {
  return '';
};
`,
      },
      {
        path: 'fonctions.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { aire, estPair, saluer } from './fonctions.js';

describe('fonctions', () => {
  it('aire multiplie largeur et hauteur', () => {
    expect(aire(3, 4)).toBe(12);
  });

  it('estPair détecte les nombres pairs', () => {
    expect(estPair(4)).toBe(true);
    expect(estPair(7)).toBe(false);
  });

  it('saluer utilise le nom, ou inconnu par défaut', () => {
    expect(saluer('Ada')).toBe('Bonjour Ada !');
    expect(saluer()).toBe('Bonjour inconnu !');
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    solutionFiles: [
      {
        path: 'fonctions.ts',
        content: `export function aire(largeur: number, hauteur: number): number {
  return largeur * hauteur;
}

export const estPair = (n: number): boolean => {
  return n % 2 === 0;
};

export const saluer = (nom = 'inconnu'): string => {
  return \`Bonjour \${nom} !\`;
};
`,
      },
      {
        path: 'fonctions.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { aire, estPair, saluer } from './fonctions.js';

describe('fonctions', () => {
  it('aire multiplie largeur et hauteur', () => {
    expect(aire(3, 4)).toBe(12);
  });

  it('estPair détecte les nombres pairs', () => {
    expect(estPair(4)).toBe(true);
    expect(estPair(7)).toBe(false);
  });

  it('saluer utilise le nom, ou inconnu par défaut', () => {
    expect(saluer('Ada')).toBe('Bonjour Ada !');
    expect(saluer()).toBe('Bonjour inconnu !');
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    runChecks: () => verifierTests(3),
  },

  // =========================================================================
  // 3. OBJETS ET TABLEAUX
  // =========================================================================
  {
    id: 'js-03-tableaux',
    number: 3,
    chapter: CH0,
    title: 'Objets et tableaux',
    subtitle: 'Transformer, filtrer et chercher dans une liste avec map, filter et find',
    duration: '8 min',
    concept: {
      intro: "Un objet regroupe des propriétés nommées : { nom: 'Ada', age: 36 }. Un tableau est une liste ordonnée : [1, 2, 3]. Les méthodes map, filter et find parcourent un tableau sans boucle : map transforme chaque élément, filter garde ceux qui respectent une condition, find renvoie le premier élément trouvé (ou undefined).",
      keyPoints: [
        "const user = { nom: 'Ada', age: 36 }; puis user.nom lit la propriété nom.",
        "[1, 2, 3].map((n) => n * 2) renvoie un nouveau tableau : [2, 4, 6].",
        "[1, 2, 3, 4].filter((n) => n % 2 === 0) garde les éléments qui donnent true.",
        "[...].find((p) => p.id === 2) renvoie le premier élément trouvé, sinon undefined.",
      ],
    },
    vocabulary: [
      { term: 'Objet', definition: "Ensemble de propriétés nommées : { nom: 'Ada', age: 36 }." },
      { term: 'Tableau', definition: "Liste ordonnée d’éléments : [1, 2, 3]. Le premier élément est à l’indice 0." },
      { term: 'map', definition: "Crée un nouveau tableau en transformant chaque élément." },
      { term: 'filter', definition: "Crée un nouveau tableau avec seulement les éléments qui respectent une condition." },
      { term: 'find', definition: "Renvoie le premier élément qui respecte une condition, ou undefined si aucun." },
      { term: 'undefined', definition: "Valeur qui signifie « pas de valeur », renvoyée par exemple par find." },
    ],
    syntaxExample: {
      title: 'Exemple avec d’autres noms (un catalogue) :',
      code: `const produits = [
  { ref: 'A1', prix: 10 },
  { ref: 'B2', prix: 25 },
];

export const prixDoubles = produits.map((p) => p.prix * 2);
export const chers = produits.filter((p) => p.prix > 20);`,
    },
    mission: {
      summary: "Écris trois fonctions dans listes.ts : une qui transforme les noms (map), une qui filtre les adultes (filter), et une qui cherche une personne par son id (find).",
      steps: [
        "Ouvre listes.ts. Dans nomsEnMajuscules, remplace return []; par return personnes.map((p) => p.nom.toUpperCase());",
        "Dans adultes, remplace return []; par return personnes.filter((p) => p.age >= 18);",
        "Dans trouverPersonne, remplace return undefined; par return personnes.find((p) => p.id === id);",
        "Clique sur « Exécuter & Vérifier ». Les trois tests doivent réussir.",
      ],
    },
    hints: [
      "toUpperCase() transforme un texte en majuscules : 'ada'.toUpperCase() vaut 'ADA'.",
      "toEqual compare le contenu d’un objet ou d’un tableau. toBe compare l’identité, utile pour les nombres et les textes.",
      "find ne renvoie pas de tableau : il renvoie un seul élément, ou undefined si aucun ne correspond.",
    ],
    starterFiles: [
      {
        path: 'listes.ts',
        content: `// Exercice : transformer et chercher dans des tableaux

export type Personne = {
  id: number;
  nom: string;
  age: number;
};

// TODO : renvoie les noms en majuscules, avec map
export function nomsEnMajuscules(personnes: Personne[]): string[] {
  return [];
}

// TODO : renvoie seulement les personnes d’au moins 18 ans, avec filter
export function adultes(personnes: Personne[]): Personne[] {
  return [];
}

// TODO : renvoie la personne dont l’id vaut id, avec find (ou undefined)
export function trouverPersonne(personnes: Personne[], id: number): Personne | undefined {
  return undefined;
}
`,
      },
      {
        path: 'listes.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { adultes, nomsEnMajuscules, trouverPersonne } from './listes.js';

const personnes = [
  { id: 1, nom: 'Ada', age: 36 },
  { id: 2, nom: 'Lou', age: 15 },
  { id: 3, nom: 'Max', age: 22 },
];

describe('listes', () => {
  it('nomsEnMajuscules transforme chaque nom avec map', () => {
    expect(nomsEnMajuscules(personnes)).toEqual(['ADA', 'LOU', 'MAX']);
  });

  it('adultes garde seulement les 18 ans et plus avec filter', () => {
    expect(adultes(personnes)).toEqual([personnes[0], personnes[2]]);
  });

  it('trouverPersonne renvoie la personne avec find', () => {
    expect(trouverPersonne(personnes, 2)).toEqual({ id: 2, nom: 'Lou', age: 15 });
    expect(trouverPersonne(personnes, 99)).toBeUndefined();
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    solutionFiles: [
      {
        path: 'listes.ts',
        content: `export type Personne = {
  id: number;
  nom: string;
  age: number;
};

export function nomsEnMajuscules(personnes: Personne[]): string[] {
  return personnes.map((p) => p.nom.toUpperCase());
}

export function adultes(personnes: Personne[]): Personne[] {
  return personnes.filter((p) => p.age >= 18);
}

export function trouverPersonne(personnes: Personne[], id: number): Personne | undefined {
  return personnes.find((p) => p.id === id);
}
`,
      },
      {
        path: 'listes.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { adultes, nomsEnMajuscules, trouverPersonne } from './listes.js';

const personnes = [
  { id: 1, nom: 'Ada', age: 36 },
  { id: 2, nom: 'Lou', age: 15 },
  { id: 3, nom: 'Max', age: 22 },
];

describe('listes', () => {
  it('nomsEnMajuscules transforme chaque nom avec map', () => {
    expect(nomsEnMajuscules(personnes)).toEqual(['ADA', 'LOU', 'MAX']);
  });

  it('adultes garde seulement les 18 ans et plus avec filter', () => {
    expect(adultes(personnes)).toEqual([personnes[0], personnes[2]]);
  });

  it('trouverPersonne renvoie la personne avec find', () => {
    expect(trouverPersonne(personnes, 2)).toEqual({ id: 2, nom: 'Lou', age: 15 });
    expect(trouverPersonne(personnes, 99)).toBeUndefined();
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    runChecks: () => verifierTests(3),
  },

  // =========================================================================
  // 4. CLASSES ET THIS
  // =========================================================================
  {
    id: 'js-04-classes',
    number: 4,
    chapter: CH0,
    title: 'Classes et this',
    subtitle: 'Créer des objets à partir d’un modèle, avec un constructeur et des méthodes',
    duration: '8 min',
    concept: {
      intro: "Une classe est un modèle pour créer des objets avec new. Le constructor s’exécute à la création et sert à initialiser les valeurs. this désigne l’objet courant : dans une méthode, this.valeur lit ou modifie la propriété de cet objet. extends permet à une classe d’hériter d’une autre et de réutiliser ses méthodes. Presque tous les services et contrôleurs NestJS sont des classes.",
      keyPoints: [
        "class Compteur { ... } définit le modèle ; new Compteur(0) crée un objet à partir de ce modèle.",
        "constructor(depart: number) { this.valeur = depart; } initialise la propriété à la création.",
        "this.valeur += 1; modifie la propriété de l’objet sur lequel on appelle la méthode.",
        "class Chat extends Animal { ... } : Chat récupère les méthodes d’Animal.",
      ],
      symfonyParallel: "En PHP, le constructeur s’appelle __construct et $this->valeur devient this.valeur. La logique est la même.",
    },
    vocabulary: [
      { term: 'Classe', definition: "Modèle qui décrit les propriétés et les méthodes d’un type d’objet." },
      { term: 'Instance / new', definition: "Objet créé à partir d’une classe avec new : new Compteur(0)." },
      { term: 'constructor', definition: "Méthode spéciale exécutée au moment du new, pour initialiser l’objet." },
      { term: 'this', definition: "Désigne l’objet courant, à l’intérieur de la classe." },
      { term: 'Méthode', definition: "Fonction définie dans une classe, appelée sur un objet : compteur.lire()." },
      { term: 'extends', definition: "Héritage : une classe reprend les propriétés et méthodes d’une autre classe." },
    ],
    syntaxExample: {
      title: 'Exemple avec d’autres noms (des animaux) :',
      code: `export class Animal {
  protected nom: string;

  constructor(nom: string) {
    this.nom = nom;
  }

  presenter(): string {
    return 'Je suis un animal : ' + this.nom;
  }
}

export class Chat extends Animal {
  presenter(): string {
    return 'Miaou, je suis ' + this.nom;
  }
}`,
    },
    mission: {
      summary: "Complète la classe Compteur dans compteur.ts : le constructeur doit utiliser depart, ajouter doit augmenter la valeur, et lire doit la renvoyer.",
      steps: [
        "Ouvre compteur.ts. Dans le constructor, remplace this.valeur = 0; par this.valeur = depart;",
        "Dans ajouter(n), écris this.valeur += n; entre les accolades.",
        "Dans lire(), remplace return 0; par return this.valeur;",
        "Clique sur « Exécuter & Vérifier ». Les trois tests doivent réussir.",
      ],
    },
    hints: [
      "Dans une classe, à l’intérieur des méthodes, utilise this. pour accéder à la propriété : this.valeur.",
      "+= ajoute une valeur à la variable : this.valeur += n équivaut à this.valeur = this.valeur + n.",
      "Chaque new Compteur(...) crée un objet séparé : deux compteurs n’ont pas la même valeur.",
    ],
    starterFiles: [
      {
        path: 'compteur.ts',
        content: `// Exercice : une classe avec un constructeur et des méthodes

export class Compteur {
  private valeur: number;

  constructor(depart: number) {
    // TODO : range depart dans this.valeur (au lieu de 0)
    this.valeur = 0;
  }

  // TODO : ajoute n à this.valeur
  ajouter(n: number): void {}

  // TODO : renvoie this.valeur
  lire(): number {
    return 0;
  }
}
`,
      },
      {
        path: 'compteur.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { Compteur } from './compteur.js';

describe('Compteur', () => {
  it('lire renvoie la valeur de départ', () => {
    expect(new Compteur(10).lire()).toBe(10);
  });

  it('ajouter augmente la valeur', () => {
    const c = new Compteur(0);
    c.ajouter(5);
    c.ajouter(2);
    expect(c.lire()).toBe(7);
  });

  it('chaque compteur a sa propre valeur', () => {
    const a = new Compteur(1);
    const b = new Compteur(100);
    a.ajouter(1);
    expect(a.lire()).toBe(2);
    expect(b.lire()).toBe(100);
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    solutionFiles: [
      {
        path: 'compteur.ts',
        content: `export class Compteur {
  private valeur: number;

  constructor(depart: number) {
    this.valeur = depart;
  }

  ajouter(n: number): void {
    this.valeur += n;
  }

  lire(): number {
    return this.valeur;
  }
}
`,
      },
      {
        path: 'compteur.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { Compteur } from './compteur.js';

describe('Compteur', () => {
  it('lire renvoie la valeur de départ', () => {
    expect(new Compteur(10).lire()).toBe(10);
  });

  it('ajouter augmente la valeur', () => {
    const c = new Compteur(0);
    c.ajouter(5);
    c.ajouter(2);
    expect(c.lire()).toBe(7);
  });

  it('chaque compteur a sa propre valeur', () => {
    const a = new Compteur(1);
    const b = new Compteur(100);
    a.ajouter(1);
    expect(a.lire()).toBe(2);
    expect(b.lire()).toBe(100);
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    runChecks: () => verifierTests(3),
  },

  // =========================================================================
  // 5. MODULES : IMPORT ET EXPORT
  // =========================================================================
  {
    id: 'js-05-modules',
    number: 5,
    chapter: CH0,
    title: 'Modules : import et export',
    subtitle: 'Partager des fonctions entre deux fichiers',
    duration: '6 min',
    concept: {
      intro: "Chaque fichier est un module. Ce qui est marqué export peut être importé dans un autre fichier avec import. Sans export, une fonction reste privée à son fichier. C’est exactement ce qui se passe dans NestJS : chaque controller, service ou module est un fichier qui exporte sa classe.",
      keyPoints: [
        "export function somme(...) rend la fonction disponible pour les autres fichiers.",
        "import { somme } from './maths.js'; récupère la fonction dans un autre fichier.",
        "Le chemin commence par ./ pour un fichier voisin, et se termine par .js dans ce cours, même si le fichier est un .ts.",
        "Une fonction sans export est invisible depuis les autres fichiers.",
      ],
    },
    vocabulary: [
      { term: 'Module', definition: "Fichier qui peut exporter et importer des valeurs. Dans ce cours, chaque fichier est un module." },
      { term: 'export', definition: "Mot-clé qui rend une valeur (fonction, classe, constante) accessible depuis les autres fichiers." },
      { term: 'import', definition: "Mot-clé qui récupère une valeur exportée par un autre fichier." },
      { term: 'Chemin relatif', definition: "Chemin qui part du fichier courant : './maths.js' pointe vers le fichier maths voisin." },
      { term: 'Import nommé', definition: "Import entre accolades : import { somme, multiplier } from './maths.js';" },
    ],
    syntaxExample: {
      title: 'Exemple avec d’autres noms (une facture) :',
      code: `// fichier utils.ts
export function arrondir(n: number): number {
  return Math.round(n);
}

// fichier facture.ts
import { arrondir } from './utils.js';

export function total(prix: number, taux: number): number {
  return arrondir(prix * (1 + taux));
}`,
    },
    mission: {
      summary: "Dans maths.ts, écris somme et multiplier. Dans calcul.ts, utilise les deux fonctions importées pour calculer somme(multiplier(a, b), c).",
      steps: [
        "Ouvre maths.ts. Dans somme, remplace return 0; par return a + b;",
        "Dans multiplier, remplace return 0; par return a * b;",
        "Ouvre calcul.ts. Dans calcul, remplace return 0; par return somme(multiplier(a, b), c);",
        "Clique sur « Exécuter & Vérifier ». Les trois tests doivent réussir.",
      ],
    },
    hints: [
      "Les deux fonctions de maths.ts sont déjà exportées : tu peux les utiliser sans rien ajouter.",
      "multiplier(a, b) est un calcul qu’on peut passer directement en argument de somme : somme(multiplier(a, b), c).",
      "Si tu supprimes le mot export d’une fonction, l’import dans calcul.ts ne fonctionne plus et la compilation échoue.",
    ],
    starterFiles: [
      {
        path: 'maths.ts',
        content: `// TODO : renvoie a + b
export function somme(a: number, b: number): number {
  return 0;
}

// TODO : renvoie a * b
export function multiplier(a: number, b: number): number {
  return 0;
}
`,
      },
      {
        path: 'calcul.ts',
        content: `import { somme, multiplier } from './maths.js';

// TODO : renvoie somme(multiplier(a, b), c)
export function calcul(a: number, b: number, c: number): number {
  return 0;
}
`,
      },
      {
        path: 'modules.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { somme, multiplier } from './maths.js';
import { calcul } from './calcul.js';

describe('modules', () => {
  it('somme additionne deux nombres', () => {
    expect(somme(2, 3)).toBe(5);
  });

  it('multiplier multiplie deux nombres', () => {
    expect(multiplier(4, 5)).toBe(20);
  });

  it('calcul combine les deux fonctions', () => {
    expect(calcul(2, 3, 4)).toBe(10);
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    solutionFiles: [
      {
        path: 'maths.ts',
        content: `export function somme(a: number, b: number): number {
  return a + b;
}

export function multiplier(a: number, b: number): number {
  return a * b;
}
`,
      },
      {
        path: 'calcul.ts',
        content: `import { somme, multiplier } from './maths.js';

export function calcul(a: number, b: number, c: number): number {
  return somme(multiplier(a, b), c);
}
`,
      },
      {
        path: 'modules.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { somme, multiplier } from './maths.js';
import { calcul } from './calcul.js';

describe('modules', () => {
  it('somme additionne deux nombres', () => {
    expect(somme(2, 3)).toBe(5);
  });

  it('multiplier multiplie deux nombres', () => {
    expect(multiplier(4, 5)).toBe(20);
  });

  it('calcul combine les deux fonctions', () => {
    expect(calcul(2, 3, 4)).toBe(10);
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    runChecks: () => verifierTests(3),
  },

  // =========================================================================
  // 6. PROMESSES, ASYNC ET AWAIT
  // =========================================================================
  {
    id: 'js-06-async',
    number: 6,
    chapter: CH0,
    title: 'Promesses, async et await',
    subtitle: 'Attendre une valeur qui arrive plus tard, sans bloquer le programme',
    duration: '8 min',
    concept: {
      intro: "Une promesse (Promise) représente une valeur qui arrivera plus tard : une réponse réseau, une lecture dans une base de données. Une fonction marquée async renvoie toujours une promesse, et à l’intérieur on peut écrire await devant une promesse : le code attend le résultat, puis continue. Dans NestJS, la plupart des méthodes de service sont async, car elles lisent ou écrivent en base.",
      keyPoints: [
        "async function f(): Promise<number> : la fonction renvoie une promesse qui se résout avec un number.",
        "const n = await maPromesse; attend le résultat et le range dans n.",
        "Promise.resolve(42) crée une promesse déjà résolue avec la valeur 42 (pratique pour les tests).",
        "await ne fonctionne qu’à l’intérieur d’une fonction async.",
      ],
    },
    vocabulary: [
      { term: 'Promise', definition: "Objet qui représente une valeur disponible plus tard. Il se résout avec une valeur ou échoue." },
      { term: 'async', definition: "Mot-clé devant une fonction : elle renvoie toujours une Promise." },
      { term: 'await', definition: "Attend qu’une Promise soit résolue et renvoie sa valeur. Utilisable seulement dans une fonction async." },
      { term: 'Promise<number>', definition: "Type TypeScript : une promesse qui se résout avec un nombre." },
      { term: 'Promise.resolve', definition: "Crée une promesse déjà résolue avec la valeur donnée." },
    ],
    syntaxExample: {
      title: 'Exemple avec d’autres noms (un utilisateur) :',
      code: `export async function chargerNom(id: number): Promise<string> {
  const nom = await Promise.resolve('Utilisateur ' + id);
  return nom;
}`,
    },
    mission: {
      summary: "Écris trois fonctions asynchrones dans asynchrone.ts : une qui attend une valeur et la double, une qui renvoie une promesse de message, et une qui additionne deux promesses.",
      steps: [
        "Ouvre asynchrone.ts. Dans doubler, ajoute const n = await valeur; puis remplace return 0; par return n * 2;",
        "Dans saluerPlusTard, remplace return Promise.resolve(''); par return Promise.resolve(`Bonjour ${nom} !`);",
        "Dans sommeDeuxValeurs, attends a et b avec await, puis renvoie leur somme.",
        "Clique sur « Exécuter & Vérifier ». Les trois tests doivent réussir.",
      ],
    },
    hints: [
      "Dans doubler, la valeur de la promesse est dans n après await valeur : n vaut 21 si la promesse se résout avec 21.",
      "Pour sommeDeuxValeurs, fais deux lignes : const x = await a; puis const y = await b;.",
      "Si TypeScript dit que await n’est pas valide, vérifie que la fonction contient bien le mot async devant.",
    ],
    starterFiles: [
      {
        path: 'asynchrone.ts',
        content: `// Exercice : attendre des promesses avec async et await

// TODO : attends la valeur, puis renvoie-la multipliée par 2
export async function doubler(valeur: Promise<number>): Promise<number> {
  return 0;
}

// TODO : renvoie une promesse qui se résout avec « Bonjour <nom> ! »
export function saluerPlusTard(nom: string): Promise<string> {
  return Promise.resolve('');
}

// TODO : attends les deux promesses et renvoie leur somme
export async function sommeDeuxValeurs(a: Promise<number>, b: Promise<number>): Promise<number> {
  return 0;
}
`,
      },
      {
        path: 'asynchrone.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { doubler, saluerPlusTard, sommeDeuxValeurs } from './asynchrone.js';

describe('asynchrone', () => {
  it('doubler attend la promesse puis multiplie par 2', async () => {
    expect(await doubler(Promise.resolve(21))).toBe(42);
  });

  it('saluerPlusTard renvoie le message', async () => {
    expect(await saluerPlusTard('Ada')).toBe('Bonjour Ada !');
  });

  it('sommeDeuxValeurs additionne deux promesses', async () => {
    expect(await sommeDeuxValeurs(Promise.resolve(2), Promise.resolve(3))).toBe(5);
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    solutionFiles: [
      {
        path: 'asynchrone.ts',
        content: `export async function doubler(valeur: Promise<number>): Promise<number> {
  const n = await valeur;
  return n * 2;
}

export function saluerPlusTard(nom: string): Promise<string> {
  return Promise.resolve(\`Bonjour \${nom} !\`);
}

export async function sommeDeuxValeurs(a: Promise<number>, b: Promise<number>): Promise<number> {
  const x = await a;
  const y = await b;
  return x + y;
}
`,
      },
      {
        path: 'asynchrone.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { doubler, saluerPlusTard, sommeDeuxValeurs } from './asynchrone.js';

describe('asynchrone', () => {
  it('doubler attend la promesse puis multiplie par 2', async () => {
    expect(await doubler(Promise.resolve(21))).toBe(42);
  });

  it('saluerPlusTard renvoie le message', async () => {
    expect(await saluerPlusTard('Ada')).toBe('Bonjour Ada !');
  });

  it('sommeDeuxValeurs additionne deux promesses', async () => {
    expect(await sommeDeuxValeurs(Promise.resolve(2), Promise.resolve(3))).toBe(5);
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    runChecks: () => verifierTests(3),
  },

  // =========================================================================
  // 7. TYPES TYPESCRIPT
  // =========================================================================
  {
    id: 'js-07-types',
    number: 7,
    chapter: CH0,
    title: 'Types TypeScript',
    subtitle: 'Décrire la forme des données : interface, type d’union et générique',
    duration: '8 min',
    concept: {
      intro: "TypeScript ajoute des types à JavaScript. Un type décrit la forme d’une donnée. Une interface décrit un objet, une union (a | b) dit « l’une ou l’autre de ces valeurs », et un générique <T> permet d’écrire une fonction qui marche pour n’importe quel type. Les types ne sont vérifiés qu’au moment de l’écriture et de la compilation : ils disparaissent ensuite dans le JavaScript exécuté.",
      keyPoints: [
        "interface Produit { nom: string; prix: number; } décrit la forme d’un objet.",
        "type Statut = 'actif' | 'inactif'; : la valeur doit être l’une de ces deux chaînes.",
        "function premier<T>(liste: T[]): T | undefined : T est choisi par TypeScript selon le tableau passé.",
        "Si un objet ne respecte pas son type, la compilation échoue avec une erreur explicite.",
      ],
    },
    vocabulary: [
      { term: 'Type', definition: "Description de la forme d’une valeur : nombre, texte, objet, tableau..." },
      { term: 'interface', definition: "Décrit la forme d’un objet : ses propriétés et leur type." },
      { term: 'type (alias)', definition: "Donne un nom à un type, par exemple type Statut = 'actif' | 'inactif';." },
      { term: 'Union (|)', definition: "Type qui accepte plusieurs possibilités : string | number." },
      { term: 'Générique <T>', definition: "Type paramétré : T est remplacé par le type réel au moment de l’appel." },
      { term: 'Type de retour', definition: "Le type écrit après les parenthèses d’une fonction : ): number." },
    ],
    syntaxExample: {
      title: 'Exemple avec d’autres noms (une bibliothèque) :',
      code: `export interface Livre {
  titre: string;
  pages: number;
}

export type Format = 'papier' | 'numerique';

export function dernier<T>(liste: T[]): T | undefined {
  return liste[liste.length - 1];
}`,
    },
    mission: {
      summary: "Complète types.ts : un calcul avec une interface, une conversion d’un statut en texte, et une fonction générique qui renvoie le premier élément d’une liste.",
      steps: [
        "Ouvre types.ts. Dans prixTTC, remplace return 0; par return produit.prix * (1 + tva);",
        "Dans statutTexte, remplace return ''; par return statut === 'actif' ? 'Actif' : 'Inactif';",
        "Dans premier, remplace return undefined; par return liste[0]; (cela renvoie undefined si la liste est vide).",
        "Clique sur « Exécuter & Vérifier ». Les trois tests doivent réussir.",
      ],
    },
    hints: [
      "Un Produit a deux propriétés : nom et prix. Le calcul utilise seulement prix.",
      "L’opérateur ternaire condition ? valeurSiVrai : valeurSiFaux remplace un petit if/else sur une seule ligne.",
      "liste[0] lit le premier élément d’un tableau. Sur un tableau vide, il renvoie undefined.",
    ],
    starterFiles: [
      {
        path: 'types.ts',
        content: `// Exercice : écrire des fonctions typées

export interface Produit {
  nom: string;
  prix: number;
}

export type Statut = 'actif' | 'inactif';

// TODO : renvoie produit.prix * (1 + tva)
export function prixTTC(produit: Produit, tva: number): number {
  return 0;
}

// TODO : renvoie 'Actif' si statut vaut 'actif', sinon 'Inactif'
export function statutTexte(statut: Statut): string {
  return '';
}

// TODO : renvoie le premier élément de liste, ou undefined si la liste est vide
export function premier<T>(liste: T[]): T | undefined {
  return undefined;
}
`,
      },
      {
        path: 'types.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { prixTTC, statutTexte, premier } from './types.js';

describe('types', () => {
  it('prixTTC ajoute la TVA au prix', () => {
    expect(prixTTC({ nom: 'Stylo', prix: 100 }, 0.2)).toBeCloseTo(120);
  });

  it('statutTexte traduit le statut en texte', () => {
    expect(statutTexte('actif')).toBe('Actif');
    expect(statutTexte('inactif')).toBe('Inactif');
  });

  it('premier renvoie le premier élément ou undefined', () => {
    expect(premier([3, 4])).toBe(3);
    expect(premier<number>([])).toBeUndefined();
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    solutionFiles: [
      {
        path: 'types.ts',
        content: `export interface Produit {
  nom: string;
  prix: number;
}

export type Statut = 'actif' | 'inactif';

export function prixTTC(produit: Produit, tva: number): number {
  return produit.prix * (1 + tva);
}

export function statutTexte(statut: Statut): string {
  return statut === 'actif' ? 'Actif' : 'Inactif';
}

export function premier<T>(liste: T[]): T | undefined {
  return liste[0];
}
`,
      },
      {
        path: 'types.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { prixTTC, statutTexte, premier } from './types.js';

describe('types', () => {
  it('prixTTC ajoute la TVA au prix', () => {
    expect(prixTTC({ nom: 'Stylo', prix: 100 }, 0.2)).toBeCloseTo(120);
  });

  it('statutTexte traduit le statut en texte', () => {
    expect(statutTexte('actif')).toBe('Actif');
    expect(statutTexte('inactif')).toBe('Inactif');
  });

  it('premier renvoie le premier élément ou undefined', () => {
    expect(premier([3, 4])).toBe(3);
    expect(premier<number>([])).toBeUndefined();
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    runChecks: () => verifierTests(3),
  },

  // =========================================================================
  // 8. DÉCORATEURS
  // =========================================================================
  {
    id: 'js-08-decorateurs',
    number: 8,
    chapter: CH0,
    title: 'Décorateurs : la magie de @Get()',
    subtitle: 'Comprendre le @ qui apparaît partout dans NestJS, et écrire un décorateur simple',
    duration: '8 min',
    concept: {
      intro: "Un décorateur est une fonction qui s’applique à une classe, une méthode ou une propriété, avec le symbole @. C’est ce qui permet à NestJS de transformer une méthode en route : @Get() est une fonction qui note sur la méthode qu’elle répond aux requêtes GET. Ici, tu écris un décorateur de classe qui ajoute une propriété à la classe.",
      keyPoints: [
        "@Nom('Robot') placé au-dessus de class Machine {} appelle Nom avec la classe Machine.",
        "Un décorateur de classe reçoit la classe elle-même dans son paramètre (cible) et peut la modifier.",
        "function Nom(valeur: string) { return function (cible) { ... }; } : Nom est une fabrique qui renvoie le vrai décorateur.",
        "NestJS en utilise partout : @Controller, @Injectable, @Get, @Body.",
      ],
      symfonyParallel: "Les décorateurs ressemblent aux attributs PHP 8 (#[Route(...)]) : une annotation placée au-dessus d’une classe ou d’une méthode.",
    },
    vocabulary: [
      { term: 'Décorateur', definition: "Fonction appliquée avec @ au-dessus d’une classe, d’une méthode ou d’une propriété." },
      { term: 'Fabrique', definition: "Fonction qui renvoie une autre fonction : Nom('Robot') renvoie le décorateur." },
      { term: 'Décorateur de classe', definition: "Décorateur qui reçoit la classe entière en paramètre." },
      { term: 'Object.assign', definition: "Copie les propriétés d’un objet dans un autre : Object.assign(cible, { nom: 'Robot' })." },
      { term: '@Get() / @Controller()', definition: "Décorateurs de NestJS : @Get() déclare une route GET, @Controller() déclare un contrôleur." },
    ],
    syntaxExample: {
      title: 'Exemple avec d’autres noms (un badge) :',
      code: `export function Badge(couleur: string) {
  return function (cible: Function): void {
    Object.assign(cible, { couleur });
  };
}

@Badge('vert')
export class Employe {}`,
    },
    mission: {
      summary: "Dans decorateur.ts, termine le décorateur Nom : il doit ajouter la propriété nom à la classe. Le fichier de test vérifie ensuite Machine et une seconde classe.",
      steps: [
        "Ouvre decorateur.ts. Dans la fonction interne, remplace le commentaire TODO par : Object.assign(cible, { nom: valeur });",
        "Ne modifie pas @Nom('Robot') : c’est la valeur que les tests attendent.",
        "Clique sur « Exécuter & Vérifier ». Les deux tests doivent réussir.",
      ],
    },
    hints: [
      "Dans le décorateur interne, cible est la classe. Object.assign(cible, { nom: valeur }) ajoute la propriété nom à cette classe.",
      "Les tests lisent la propriété nom de Machine et d’Auto. Tu n’as rien d’autre à écrire.",
      "Si la compilation affiche une erreur sur le @, vérifie que la ligne du décorateur est juste au-dessus de la classe.",
    ],
    starterFiles: [
      {
        path: 'decorateur.ts',
        content: `// Un décorateur est une fonction. Nom('Robot') renvoie le décorateur appliqué à la classe.
export function Nom(valeur: string) {
  return function (cible: Function): void {
    // TODO : ajoute la propriété nom à la classe. Indice : Object.assign(cible, { nom: valeur });
  };
}

@Nom('Robot')
export class Machine {}
`,
      },
      {
        path: 'decorateur.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { Machine, Nom } from './decorateur.js';

@Nom('Voiture')
class Auto {}

describe('décorateur Nom', () => {
  it('ajoute la propriété nom à la classe Machine', () => {
    expect((Machine as unknown as { nom?: string }).nom).toBe('Robot');
  });

  it('fonctionne avec une autre classe', () => {
    expect((Auto as unknown as { nom?: string }).nom).toBe('Voiture');
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    solutionFiles: [
      {
        path: 'decorateur.ts',
        content: `export function Nom(valeur: string) {
  return function (cible: Function): void {
    Object.assign(cible, { nom: valeur });
  };
}

@Nom('Robot')
export class Machine {}
`,
      },
      {
        path: 'decorateur.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { Machine, Nom } from './decorateur.js';

@Nom('Voiture')
class Auto {}

describe('décorateur Nom', () => {
  it('ajoute la propriété nom à la classe Machine', () => {
    expect((Machine as unknown as { nom?: string }).nom).toBe('Robot');
  });

  it('fonctionne avec une autre classe', () => {
    expect((Auto as unknown as { nom?: string }).nom).toBe('Voiture');
  });
});
`,
      },
      SANDBOX_MODULE,
    ],
    runChecks: () => verifierTests(2),
  },
];
