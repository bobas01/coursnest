import { SyntaxExample, VocabularyItem } from '../models/lesson.model';

/**
 * Guides pédagogiques : pour chaque leçon, on ajoute
 * - le vocabulaire expliqué,
 * - un exemple de syntaxe (avec d'autres noms que l'exercice, pour ne pas donner la solution),
 * - des étapes détaillées et des indices plus explicites.
 * Ils remplacent `mission.steps` et `hints` de la leçon correspondante (voir lessons.data.ts).
 */
export interface LessonGuide {
  vocabulary: VocabularyItem[];
  syntaxExample: SyntaxExample;
  steps: string[];
  hints: string[];
}

export const LESSON_GUIDES: Record<string, LessonGuide> = {
  // =========================================================================
  // 1. Premier Controller & @Get()
  // =========================================================================
  'ex-01-get': {
    vocabulary: [
      { term: 'Controller', definition: `Classe qui reçoit les requêtes HTTP et décide quoi renvoyer.` },
      { term: 'Décorateur (@)', definition: `Instruction écrite au-dessus d’une classe ou d’une méthode pour lui donner un rôle. Ex : @Get() dit « cette méthode répond à un GET ».` },
      { term: 'Route', definition: `Combinaison d’une méthode HTTP (GET, POST...) et d’une URL. Ici : GET /hello.` },
      { term: 'JSON', definition: `Format texte pour échanger des données, ex : { "message": "Bonjour" }.` },
      { term: 'Statut HTTP', definition: `Code de réponse : 200 = OK, 201 = créé, 404 = introuvable.` },
    ],
    syntaxExample: {
      title: `Exemple avec une autre route (à adapter, ne copie pas tel quel) :`,
      code: `import { Controller, Get } from '@nestjs/common';

@Controller('ping')
export class PingController {
  @Get()
  ping() {
    return { status: 'ok' };
  }
}`,
    },
    steps: [
      `Ouvre hello.controller.ts. La méthode sayHello() existe déjà, mais elle n’a rien au-dessus d’elle.`,
      `Vérifie que Get est bien importé en haut du fichier : import { Controller, Get } from '@nestjs/common';`,
      `Juste au-dessus de sayHello(), écris @Get() (sans rien entre les parenthèses : le préfixe /hello est déjà défini par @Controller('hello')).`,
      `Remplace return {}; par return { message: 'Bonjour NestJS' }; (attention aux accolades, aux guillemets et au point-virgule).`,
      `Clique sur « Exécuter & Vérifier » (ou Ctrl+S) pour tester GET /hello.`,
    ],
    hints: [
      `Le décorateur @Get() se place sur la ligne juste avant sayHello(). Il ne contient rien entre parenthèses ici.`,
      `Le corps de la méthode doit être : return { message: 'Bonjour NestJS' };`,
    ],
  },

  // =========================================================================
  // 2. @Param & @Query
  // =========================================================================
  'ex-02-param-query': {
    vocabulary: [
      { term: 'Paramètre d’URL (@Param)', definition: `Valeur placée dans le chemin de l’URL. Dans /greet/Alex, la valeur est 'Alex'. On la déclare dans la route avec :name.` },
      { term: 'Query string (@Query)', definition: `Partie de l’URL après le « ? », ex : ?lang=en. Chaque paramètre s’écrit clé=valeur.` },
      { term: 'Paramètre optionnel', definition: `Le « ? » dans lang?: string signifie que la valeur peut être absente. Dans ce cas, elle vaut undefined.` },
      { term: 'Template string', definition: `Texte entre backticks avec des variables dedans : \`Hello \${name}\` donne « Hello Alex ».` },
      { term: 'Opérateur ternaire', definition: `Forme courte d’un if : condition ? valeurSiVrai : valeurSiFaux.` },
      { term: '=== (égalité stricte)', definition: `Compare la valeur ET le type. 'en' === 'en' est vrai ; 'en' === 'EN' est faux.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (URL : GET /users/42?role=admin) :`,
      code: `import { Controller, Get, Param, Query } from '@nestjs/common';

@Controller('users')
export class UsersController {
  @Get(':id')
  findOne(@Param('id') id: string, @Query('role') role?: string) {
    return { id, role };
  }
}`,
    },
    steps: [
      `Dans greet.controller.ts, écris @Get(':name') juste au-dessus de greet(). Le « : » devant name signifie « n’importe quelle valeur ici ».`,
      `Remplace les parenthèses vides de greet() par (@Param('name') name: string, @Query('lang') lang?: string). @Param lit le segment de l’URL, @Query lit le paramètre après le « ? ».`,
      `Dans le corps de la méthode, crée une variable : const greeting = ... avec un ternaire. La condition est lang === 'en' ; si elle est vraie, prends \`Hello \${name}\`, sinon \`Bonjour \${name}\`.`,
      `Termine la méthode par return { greeting }; (un objet avec une clé greeting).`,
      `Lance « Exécuter & Vérifier » : le test appelle /greet/Alex (français) puis /greet/Alex?lang=en (anglais).`,
    ],
    hints: [
      `Le ternaire s’écrit : condition ? siVrai : siFaux. Ici la condition est lang === 'en'.`,
      `const greeting = lang === 'en' ? \`Hello \${name}\` : \`Bonjour \${name}\`; return { greeting };`,
    ],
  },

  // =========================================================================
  // 3. @Post & @Body
  // =========================================================================
  'ex-03-post-body': {
    vocabulary: [
      { term: 'Requête POST', definition: `Envoi de données au serveur pour créer quelque chose. GET, lui, sert à lire.` },
      { term: 'Corps de requête (body)', definition: `Données envoyées avec la requête, ici au format JSON : { "text": "NestJS" }.` },
      { term: 'DTO', definition: `« Data Transfer Object » : la forme attendue des données. Ex : interface EchoDto { text: string }.` },
      { term: 'Interface TypeScript', definition: `Décrit la forme d’un objet (ses champs et leur type). Elle n’existe plus à l’exécution, elle sert seulement à vérifier le code.` },
      { term: 'Propriété', definition: `Clé d’un objet. Dans body.text, text est la propriété de body.` },
      { term: '.length', definition: `Nombre de caractères d’un texte. 'abc'.length vaut 3.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (requête POST /books avec { "title": "Dune" }) :`,
      code: `import { Body, Controller, Post } from '@nestjs/common';

interface CreateBookDto {
  title: string;
}

@Controller('books')
export class BooksController {
  @Post()
  create(@Body() body: CreateBookDto) {
    return { saved: body.title, size: body.title.length };
  }
}`,
    },
    steps: [
      `Dans echo.controller.ts, écris @Post() juste au-dessus de echo(). Sans argument, la route répond à POST /echo.`,
      `Remplace echo() par echo(@Body() body: EchoDto). @Body récupère le JSON envoyé ; EchoDto indique sa forme (un champ text).`,
      `Dans le corps, écris return { ... }; avec deux clés : received qui vaut body.text, et length qui vaut body.text.length.`,
      `Fais attention à l’orthographe : body.text (avec un point), pas body_text.`,
      `Clique sur « Exécuter & Vérifier » : le test envoie { "text": "NestJS" } et attend un statut 201.`,
    ],
    hints: [
      `Les imports Body et Post sont déjà présents en haut du fichier : ne les supprime pas.`,
      `return { received: body.text, length: body.text.length };`,
    ],
  },

  // =========================================================================
  // 4. Codes HTTP & Exceptions
  // =========================================================================
  'ex-04-status-exceptions': {
    vocabulary: [
      { term: '@HttpCode(204)', definition: `Décorateur qui change le code de succès renvoyé. 204 = « réussi, mais sans contenu ».` },
      { term: 'Exception', definition: `Erreur volontaire qu’on lance avec throw. NestJS la transforme en réponse HTTP d’erreur.` },
      { term: 'throw', definition: `« Lancer » une erreur : la fonction s’arrête immédiatement et l’erreur part vers le client.` },
      { term: 'NotFoundException', definition: `Exception qui renvoie une erreur 404 (ressource introuvable).` },
      { term: 'if (...) { ... }', definition: `Exécute le bloc entre accolades seulement si la condition est vraie.` },
      { term: '!== (différent de)', definition: `id !== '1' est vrai quand id n’est pas égal à '1'.` },
      { term: '@Param(\'id\') id: string', definition: `Valeur de l’URL. Elle est toujours de type string, donc on la compare à '1' (avec des guillemets).` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (GET /products/:id renvoie 400 si l’id n’est pas "1") :`,
      code: `import { BadRequestException, Controller, Get, Param } from '@nestjs/common';

@Controller('products')
export class ProductsController {
  @Get(':id')
  findOne(@Param('id') id: string) {
    if (id !== '1') {
      throw new BadRequestException('Mauvais identifiant');
    }
    return { id };
  }
}`,
    },
    steps: [
      `Dans demo.controller.ts, écris @HttpCode(204) sur la ligne juste au-dessus de @Delete('cache') (il marche aussi en dessous).`,
      `Dans getItem(), commence par un if : if (id !== '1') { ... }.`,
      `Entre les accolades du if, écris throw new NotFoundException('Introuvable');.`,
      `Après le if (en dehors des accolades), garde le return { id: '1', name: 'Clé USB' }; qui est déjà là.`,
      `Lance « Exécuter & Vérifier » : il teste DELETE /cache (204), GET /items/1 (200) et GET /items/999 (404).`,
    ],
    hints: [
      `@HttpCode(204) se place au-dessus de @Delete('cache') ; la ligne @Delete reste en place.`,
      `Structure attendue : if (id !== '1') { throw new NotFoundException('Introuvable'); }`,
    ],
  },

  // =========================================================================
  // 5. Services & Injection de dépendances
  // =========================================================================
  'ex-05-services': {
    vocabulary: [
      { term: 'Service', definition: `Classe qui contient la logique (calculs, données). On la décore avec @Injectable().` },
      { term: '@Injectable()', definition: `Indique à NestJS que cette classe peut être créée et injectée dans d’autres classes.` },
      { term: 'Injection de dépendances', definition: `NestJS crée le service et le donne automatiquement au controller. Tu n’as pas à faire new toi-même.` },
      { term: 'constructor', definition: `Fonction spéciale exécutée à la création de l’objet. Ses paramètres sont les dépendances à injecter.` },
      { term: 'private readonly', definition: `Raccourci TypeScript : crée une propriété de classe accessible avec this, et qu’on ne peut pas réaffecter.` },
      { term: 'this', definition: `Désigne l’objet courant. this.quotesService est le service injecté dans le controller.` },
      { term: 'providers', definition: `Liste des services déclarés dans un module. NestJS sait ainsi qu’il doit les créer.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un service de chats) :`,
      code: `// cats.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class CatsService {
  getAll(): string[] {
    return ['Mimi', 'Felix'];
  }
}

// cats.controller.ts
import { Controller, Get } from '@nestjs/common';
import { CatsService } from './cats.service.js';

@Controller('cats')
export class CatsController {
  constructor(private readonly catsService: CatsService) {}

  @Get()
  findAll() {
    return { cats: this.catsService.getAll() };
  }
}`,
    },
    steps: [
      `Dans quotes.controller.ts, ajoute le constructeur dans la classe, juste avant @Get('count') : constructor(private readonly quotesService: QuotesService) {}.`,
      `Dans getCount(), remplace return { count: 0 }; par return { count: this.quotesService.getCount() };.`,
      `Fais de même dans getRandom() : return { quote: this.quotesService.getRandom() };.`,
      `Dans sandbox.module.ts, remplace le TODO par providers: [QuotesService], dans le @Module, à côté de controllers.`,
      `Lance « Exécuter & Vérifier » pour tester GET /quotes/count et GET /quotes/random.`,
    ],
    hints: [
      `constructor(private readonly quotesService: QuotesService) {}`,
      `Dans sandbox.module.ts, à l’intérieur de @Module({ ... }) : providers: [QuotesService]`,
    ],
  },

  // =========================================================================
  // 6. Module dédié
  // =========================================================================
  'ex-06-modules': {
    vocabulary: [
      { term: 'Module', definition: `Regroupe les controllers, services et imports d’une même fonctionnalité. Déclaré avec @Module({ ... }).` },
      { term: 'controllers', definition: `Liste des controllers du module. Sans eux dans cette liste, leurs routes n’existent pas.` },
      { term: 'providers', definition: `Liste des services du module, à créer et injecter.` },
      { term: 'imports', definition: `Liste des autres modules qu’on veut utiliser dans celui-ci.` },
      { term: 'Feature (fonctionnalité)', definition: `Un domaine de l’app : notes, utilisateurs, produits... Chaque feature a son module.` },
      { term: 'Virgule entre propriétés', definition: `Dans @Module({ controllers: [...], providers: [...] }), sépare chaque propriété par une virgule.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un module Utilisateurs) :`,
      code: `// users/users.module.ts
import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}

// sandbox.module.ts (le module principal)
@Module({
  imports: [UsersModule],
})
export class SandboxModule {}`,
    },
    steps: [
      `Ouvre notes/notes.module.ts. Dans le @Module({ ... }), remplace le TODO par controllers: [NotesController] et providers: [NotesService].`,
      `Vérifie que les imports en haut du fichier sont bien là : NotesController et NotesService doivent être importés (ils le sont déjà dans le fichier de départ).`,
      `Ouvre sandbox.module.ts. L’import de NotesModule est déjà présent en haut du fichier.`,
      `Dans le @Module({ ... }) de sandbox.module.ts, remplace le TODO par imports: [NotesModule].`,
      `Lance « Exécuter & Vérifier » : le test appelle GET /notes.`,
    ],
    hints: [
      `Dans notes.module.ts : @Module({ controllers: [NotesController], providers: [NotesService] })`,
      `Dans sandbox.module.ts : @Module({ imports: [NotesModule] })`,
    ],
  },

  // =========================================================================
  // 7. Partager un Service (exports)
  // =========================================================================
  'ex-07-exports': {
    vocabulary: [
      { term: 'Encapsulation', definition: `Un module cache ses services par défaut : les autres modules ne peuvent pas les utiliser.` },
      { term: 'exports', definition: `Liste de ce qu’un module rend disponible aux autres modules qui l’importent.` },
      { term: 'imports', definition: `Dans le module qui veut utiliser le service, on importe le module qui l’exporte.` },
      { term: 'Provider', definition: `Service déclaré dans providers. Un provider exporté peut être injecté ailleurs.` },
      { term: 'Injection par constructeur', definition: `Recevoir un service en paramètre du constructor : constructor(private readonly formatService: FormatService) {}.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un MathModule qui partage son service) :`,
      code: `// math/math.module.ts
@Module({
  providers: [MathService],
  exports: [MathService],
})
export class MathModule {}

// app.module.ts
@Module({
  imports: [MathModule],
  controllers: [CalcController],
})
export class AppModule {}`,
    },
    steps: [
      `Ouvre format/format.module.ts. Dans le @Module({ ... }), ajoute exports: [FormatService], à côté de providers.`,
      `Ouvre sandbox.module.ts. L’import de FormatModule est déjà en haut du fichier : dans le @Module, remplace le TODO par imports: [FormatModule].`,
      `Ouvre report.controller.ts. Dans la classe, ajoute le constructeur : constructor(private readonly formatService: FormatService) {}.`,
      `Dans la méthode, remplace le TODO par return { formatted: this.formatService.shout('nestjs') };.`,
      `Lance « Exécuter & Vérifier » pour tester la route de ReportController.`,
    ],
    hints: [
      `FormatModule doit avoir à la fois providers: [FormatService] ET exports: [FormatService].`,
      `Dans ReportController : constructor(private readonly formatService: FormatService) {}`,
    ],
  },

  // =========================================================================
  // 8. Provider personnalisé (useValue)
  // =========================================================================
  'ex-08-custom-provider': {
    vocabulary: [
      { term: 'Provider personnalisé', definition: `Un « fournisseur » de valeur qui n’est pas forcément une classe : un objet, un nombre, une constante...` },
      { term: 'Token', definition: `Nom qui identifie le provider, ici la chaîne 'APP_CONFIG'.` },
      { term: 'useValue', definition: `Indique la valeur à fournir. Ex : { provide: 'APP_CONFIG', useValue: { appName: 'ToolBox' } }.` },
      { term: '@Inject(\'TOKEN\')', definition: `Décorateur qui dit « injecte le provider qui porte ce nom ». Il est utile car le token n’est pas une classe.` },
      { term: 'Objet littéral', definition: `Objet écrit directement avec des accolades : { appName: 'ToolBox', version: '1.0' }.` },
      { term: 'Interface', definition: `Décrit la forme de l’objet de configuration, pour que TypeScript vérifie les champs.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un nom de site injecté) :`,
      code: `// site.module.ts
@Module({
  controllers: [SiteController],
  providers: [{ provide: 'SITE_NAME', useValue: 'Mon site' }],
})
export class SiteModule {}

// site.controller.ts
import { Controller, Get, Inject } from '@nestjs/common';

@Controller('site')
export class SiteController {
  constructor(@Inject('SITE_NAME') private readonly siteName: string) {}

  @Get()
  getName() {
    return { name: this.siteName };
  }
}`,
    },
    steps: [
      `Ouvre sandbox.module.ts. Dans le @Module({ ... }), ajoute providers: [{ provide: 'APP_CONFIG', useValue: { appName: 'ToolBox', version: '1.0' } }].`,
      `Vérifie qu’il y a une virgule entre controllers et providers.`,
      `Ouvre config.controller.ts. Dans le constructeur, ajoute @Inject('APP_CONFIG') juste devant private readonly config.`,
      `Dans getConfig(), remplace le TODO par return this.config;.`,
      `Lance « Exécuter & Vérifier » pour tester GET /config.`,
    ],
    hints: [
      `constructor(@Inject('APP_CONFIG') private readonly config: { appName: string; version: string }) {}`,
      `Dans getConfig() : return this.config;`,
    ],
  },

  // =========================================================================
  // 9. Créer & Lister des tâches
  // =========================================================================
  'ex-09-create-list': {
    vocabulary: [
      { term: 'Singleton', definition: `Un service n’existe qu’en une seule instance. Son tableau garde donc ses données entre les requêtes.` },
      { term: 'En mémoire', definition: `Données stockées dans la RAM : elles disparaissent quand le serveur redémarre.` },
      { term: 'POST / GET', definition: `POST crée une ressource (et renvoie 201 par défaut). GET lit des données.` },
      { term: 'Tableau', definition: `Liste ordonnée d’éléments, ex : [1, 2, 3]. On ajoute un élément avec .push().` },
      { term: 'Propriété de classe', definition: `Variable définie dans la classe, ex : private tasks = []. On y accède avec this.tasks.` },
      { term: 'nextId++', definition: `Donne la valeur actuelle de nextId, puis l’augmente de 1. Pratique pour fabriquer un id unique.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (une liste de livres en mémoire) :`,
      code: `// books.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class BooksService {
  private books: string[] = [];

  add(name: string) {
    this.books.push(name);
    return name;
  }

  findAll() {
    return this.books;
  }
}`,
    },
    steps: [
      `Dans tasks.service.ts, dans create(title), crée l’objet : const task = { id: this.nextId++, title, done: false };`,
      `Ajoute-le au tableau : this.tasks.push(task);`,
      `Termine create() par return task;.`,
      `Dans tasks.controller.ts, findAll() a déjà @Get() : ne le modifie pas.`,
      `Remplace le TODO par une nouvelle méthode : écris @Post() puis create(@Body() body: { title: string }) { ... }. @Post() répond aux requêtes POST /tasks.`,
      `Dans le corps de create, retourne le résultat du service : return this.tasksService.create(body.title);. Puis lance « Exécuter & Vérifier ».`,
    ],
    hints: [
      `const task = { id: this.nextId++, title, done: false }; this.tasks.push(task); return task;`,
      `Dans TasksController : @Post() create(@Body() body: { title: string }) { return this.tasksService.create(body.title); }`,
    ],
  },

  // =========================================================================
  // 10. Modifier & Supprimer (CRUD + 404)
  // =========================================================================
  'ex-10-crud-full': {
    vocabulary: [
      { term: 'PATCH', definition: `Modification partielle : on n’envoie que les champs à changer.` },
      { term: 'DELETE', definition: `Suppression d’une ressource.` },
      { term: 'undefined', definition: `Valeur « absente ». dto.done !== undefined signifie « le champ done a été envoyé ».` },
      { term: 'findIndex', definition: `Renvoie la position du premier élément qui respecte la condition, ou -1 s’il n’existe pas.` },
      { term: 'splice(index, 1)', definition: `Retire 1 élément à la position index du tableau.` },
      { term: 'findOne(id)', definition: `Méthode du service déjà écrite : elle renvoie la tâche, ou lève 404 si elle n’existe pas.` },
    ],
    syntaxExample: {
      title: `Exemple générique sur un tableau (à ne pas confondre avec l’exercice) :`,
      code: `const fruits = ['pomme', 'poire', 'banane'];

const index = fruits.findIndex((f) => f === 'poire'); // 1
fruits.splice(index, 1); // retire 'poire'
// fruits vaut maintenant ['pomme', 'banane']`,
    },
    steps: [
      `Dans tasks.service.ts, dans update(id, dto), commence par : const task = this.findOne(id); (findOne lève déjà le 404 si la tâche n’existe pas).`,
      `Ajoute la modification du titre : if (dto.title !== undefined) { task.title = dto.title; }`,
      `Ajoute la même logique pour done avec dto.done, puis termine update() par return task;.`,
      `Dans remove(id), cherche la position : const idx = this.tasks.findIndex((t) => t.id === id);`,
      `Si idx vaut -1, lance throw new NotFoundException(); sinon, supprime avec this.tasks.splice(idx, 1); et termine par return { deleted: true };.`,
      `Lance « Exécuter & Vérifier » pour tester PATCH, DELETE et les 404.`,
    ],
    hints: [
      `Dans update() : const task = this.findOne(id); if (dto.done !== undefined) task.done = dto.done; return task;`,
      `Dans remove() : const idx = this.tasks.findIndex((t) => t.id === id); if (idx === -1) throw new NotFoundException(); this.tasks.splice(idx, 1);`,
    ],
  },

  // =========================================================================
  // 11. Filtrage & Recherche
  // =========================================================================
  'ex-11-filtering': {
    vocabulary: [
      { term: 'Query optionnelle', definition: `Paramètre que l’utilisateur peut omettre. Sans lui, sa valeur est undefined.` },
      { term: 'string et number', definition: `Les paramètres d’URL arrivent toujours en string. Number('50') convertit le texte en nombre 50.` },
      { term: '.filter()', definition: `Crée un nouveau tableau avec seulement les éléments qui respectent la condition.` },
      { term: 'let', definition: `Variable qu’on peut réaffecter (contrairement à const). Utile pour réduire la liste étape par étape.` },
      { term: 'Fonction fléchée', definition: `Écriture courte d’une fonction : (p) => p.price <= 100 est une fonction qui teste un produit.` },
      { term: '<= (inférieur ou égal)', definition: `p.price <= 100 est vrai si le prix vaut 100 ou moins.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (filtrer des voitures par couleur) :`,
      code: `@Get()
findAll(@Query('color') color?: string) {
  let result = this.cars;
  if (color) {
    result = result.filter((c) => c.color === color);
  }
  return result;
}`,
    },
    steps: [
      `Dans products.controller.ts, les paramètres de findAll() sont déjà déclarés : repère category et maxPrice.`,
      `Dans le corps, remplace return this.products; par let result = this.products; (let, car on va réaffecter result).`,
      `Ajoute un if pour la catégorie : if (category) { result = result.filter((p) => p.category === category); }`,
      `Ajoute un if pour le prix : if (maxPrice) { result = result.filter((p) => p.price <= Number(maxPrice)); }`,
      `Termine par return result;. Teste ensuite GET /products, /products?category=tech et /products?maxPrice=100.`,
    ],
    hints: [
      `Commence par let result = this.products;`,
      `if (category) result = result.filter((p) => p.category === category);`,
    ],
  },

  // =========================================================================
  // 12. Sous-ressources (Auteurs & Livres)
  // =========================================================================
  'ex-12-relations': {
    vocabulary: [
      { term: 'Route imbriquée', definition: `Une ressource accessible à l’intérieur d’une autre : /authors/:id/books = les livres d’un auteur.` },
      { term: 'Ressource parente / enfant', definition: `L’auteur est le parent ; ses livres sont les enfants.` },
      { term: 'find()', definition: `Renvoie le premier élément qui respecte la condition, ou undefined s’il n’y en a pas.` },
      { term: '!author', definition: `Vrai quand author vaut undefined (l’auteur n’existe pas).` },
      { term: '.filter()', definition: `Renvoie TOUS les éléments qui respectent la condition, sous forme de tableau.` },
      { term: 'Comparaison de nombres', definition: `b.authorId === authorId compare deux nombres : il faut donc convertir l’id de l’URL avec Number().` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (les pilotes d’une voiture) :`,
      code: `@Get(':id/drivers')
getDrivers(@Param('id') id: string) {
  const carId = Number(id);
  const car = this.cars.find((c) => c.id === carId);
  if (!car) {
    throw new NotFoundException('Voiture introuvable');
  }
  return this.drivers.filter((d) => d.carId === carId);
}`,
    },
    steps: [
      `Dans authors.controller.ts, à l’endroit du TODO, écris @Get(':id/books') puis une méthode getBooks(@Param('id') id: string) { }.`,
      `Dans getBooks(), convertis l’id en nombre : const authorId = Number(id);`,
      `Cherche l’auteur : const author = this.authors.find((a) => a.id === authorId);`,
      `Si l’auteur n’existe pas : if (!author) { throw new NotFoundException(); }`,
      `Retourne les livres : return this.books.filter((b) => b.authorId === authorId);`,
      `Lance « Exécuter & Vérifier » : il teste GET /authors/1/books et GET /authors/999/books (404).`,
    ],
    hints: [
      `const author = this.authors.find((a) => a.id === authorId); if (!author) throw new NotFoundException();`,
      `return this.books.filter((b) => b.authorId === authorId);`,
    ],
  },

  // =========================================================================
  // 13. Pipes intégrés (ParseIntPipe)
  // =========================================================================
  'ex-13-parse-int-pipe': {
    vocabulary: [
      { term: 'Pipe', definition: `Code qui s’exécute avant le controller pour transformer ou valider une valeur.` },
      { term: 'ParseIntPipe', definition: `Pipe intégré : convertit le texte en nombre, et renvoie une erreur 400 si ce n’est pas un nombre.` },
      { term: '400 Bad Request', definition: `Erreur envoyée quand la donnée du client est invalide.` },
      { term: '@Param(\'id\', ParseIntPipe)', definition: `Deuxième argument de @Param : indique le pipe à appliquer à la valeur.` },
      { term: 'Type number', definition: `Type TypeScript pour un nombre : id: number. Contrairement à string, on peut faire id * 2.` },
      { term: '* (multiplication)', definition: `id * 2 renvoie le double de id.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (GET /orders/:id) :`,
      code: `import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';

@Controller('orders')
export class OrdersController {
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return { id, next: id + 1 };
  }
}`,
    },
    steps: [
      `Dans articles.controller.ts, repère la méthode findOne avec @Param('id').`,
      `Importe ParseIntPipe depuis '@nestjs/common' si ce n’est pas déjà fait.`,
      `Ajoute ParseIntPipe en deuxième argument : @Param('id', ParseIntPipe).`,
      `Change le type du paramètre en number : id: number.`,
      `Retourne { id, doubled: id * 2 }. Lance « Exécuter & Vérifier » : GET /articles/21 doit donner doubled: 42, et GET /articles/abc doit renvoyer 400.`,
    ],
    hints: [
      `findOne(@Param('id', ParseIntPipe) id: number) { return { id, doubled: id * 2 }; }`,
    ],
  },

  // =========================================================================
  // 14. Pipe de validation personnalisé
  // =========================================================================
  'ex-14-custom-pipe': {
    vocabulary: [
      { term: 'Pipe personnalisé', definition: `Classe que tu écris toi-même pour valider ou nettoyer une donnée.` },
      { term: 'PipeTransform', definition: `Interface qui impose une méthode transform(value). Elle reçoit la donnée et renvoie la donnée (valide ou nettoyée).` },
      { term: 'trim()', definition: `Supprime les espaces au début et à la fin : '  a ' devient 'a'.` },
      { term: 'toLowerCase()', definition: `Met un texte en minuscules : 'ABC' devient 'abc'.` },
      { term: 'includes()', definition: `Vérifie qu’un texte contient une valeur : 'a@b.fr'.includes('@') vaut true.` },
      { term: '!', definition: `Négation : !x est vrai quand x est faux. !value.email.includes('@') est vrai si le « @ » est absent.` },
      { term: 'BadRequestException', definition: `Exception qui renvoie 400 : les données envoyées ne sont pas valables.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un pipe qui nettoie un pseudo) :`,
      code: `import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class UsernamePipe implements PipeTransform {
  transform(value: { username: string }) {
    if (!value.username) {
      throw new BadRequestException('Pseudo requis');
    }
    return { username: value.username.trim().toLowerCase() };
  }
}

// Dans le controller :
// @Body(UsernamePipe) body: { username: string }`,
    },
    steps: [
      `Dans register.pipe.ts, dans transform(value), ajoute une condition : si value.email ne contient pas '@', lance throw new BadRequestException('Email invalide').`,
      `Ajoute une deuxième condition : si value.password.length est inférieur à 6, lance throw new BadRequestException('Mot de passe trop court').`,
      `Retourne les données nettoyées : return { email: value.email.trim().toLowerCase(), password: value.password };`,
      `Ouvre auth.controller.ts et remplace @Body() body: RegisterDto par @Body(RegisterPipe) body: RegisterDto.`,
      `Lance « Exécuter & Vérifier » pour tester l’inscription avec des données valides et invalides.`,
    ],
    hints: [
      `if (!value?.email || !value.email.includes('@')) throw new BadRequestException('Email invalide');`,
      `Dans auth.controller.ts : register(@Body(RegisterPipe) body: RegisterDto)`,
    ],
  },

  // =========================================================================
  // 15. Guard & Protection
  // =========================================================================
  'ex-15-guard': {
    vocabulary: [
      { term: 'Guard', definition: `Gardien qui décide si une requête peut continuer. Il renvoie true (on laisse passer) ou bloque la requête.` },
      { term: 'CanActivate', definition: `Interface qui impose la méthode canActivate(context). Elle doit renvoyer true ou false.` },
      { term: 'ExecutionContext (context)', definition: `Objet qui contient des infos sur la requête en cours.` },
      { term: 'Header HTTP', definition: `Information envoyée avec la requête, ex : x-api-key: secret123.` },
      { term: 'req.headers[\'x-api-key\']', definition: `Lit la valeur d’un header. On utilise des crochets car le nom contient un tiret.` },
      { term: 'UnauthorizedException', definition: `Exception qui renvoie 401 : l’utilisateur n’est pas authentifié.` },
      { term: '@UseGuards(...)', definition: `Décorateur qui applique un guard à une route ou à un controller.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un guard qui vérifie un header role) :`,
      code: `import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    return req.headers['role'] === 'admin';
  }
}

// Dans le controller :
// @Get('dashboard')
// @UseGuards(AdminGuard)
// dashboard() { return { ok: true }; }`,
    },
    steps: [
      `Ouvre api-key.guard.ts. Dans canActivate(context), récupère la requête : const req = context.switchToHttp().getRequest();`,
      `Ajoute une condition : if (req.headers['x-api-key'] !== 'secret123') { throw new UnauthorizedException(); }`,
      `Termine la méthode par return true; (la requête est autorisée).`,
      `Ouvre secret.controller.ts et ajoute @UseGuards(ApiKeyGuard) juste au-dessus de getSecret() (l’import est déjà là).`,
      `Lance « Exécuter & Vérifier » : le test vérifie GET /secret avec et sans le header x-api-key.`,
    ],
    hints: [
      `const req = context.switchToHttp().getRequest();`,
      `if (req.headers['x-api-key'] !== 'secret123') throw new UnauthorizedException();`,
    ],
  },

  // =========================================================================
  // 16. Interceptor de réponse
  // =========================================================================
  'ex-16-interceptor': {
    vocabulary: [
      { term: 'Interceptor', definition: `Classe qui s’exécute autour du controller : avant la requête ET après la réponse.` },
      { term: 'intercept(context, next)', definition: `Méthode à écrire dans l’interceptor. next représente la suite (le controller).` },
      { term: 'next.handle()', definition: `Lance le controller et renvoie sa réponse sous forme d’Observable.` },
      { term: 'Observable', definition: `Flux de données (RxJS). Pas besoin de tout comprendre : on le transforme avec .pipe().` },
      { term: 'map()', definition: `Opérateur RxJS qui transforme chaque valeur reçue. Il s’importe depuis 'rxjs/operators'.` },
      { term: 'Objet littéral { success: true, data }', definition: `Raccourci : { success: true, data: data } s’écrit { success: true, data }.` },
      { term: 'Wrapper', definition: `« Enveloppe » : on entoure la vraie réponse d’un objet commun à toutes les routes.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (ajouter une date à chaque réponse) :`,
      code: `import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { map } from 'rxjs/operators';

@Injectable()
export class AddDateInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(
      map((data) => ({ data, sentAt: new Date().toISOString() })),
    );
  }
}`,
    },
    steps: [
      `Ouvre wrap-response.interceptor.ts. Dans intercept(context, next), écris return next.handle().pipe( ... ); (pipe reçoit la transformation).`,
      `Dans pipe(...), écris map((data) => ({ success: true, data })). Les parenthèses autour de l’objet sont obligatoires.`,
      `Vérifie que map est bien importé depuis 'rxjs/operators' (déjà présent dans le fichier de départ).`,
      `Ouvre profile.controller.ts et ajoute @UseInterceptors(WrapResponseInterceptor) juste au-dessus de la méthode GET (l’import est déjà là).`,
      `Lance « Exécuter & Vérifier » : la réponse de GET /profile doit contenir success et data.`,
    ],
    hints: [
      `return next.handle().pipe(map((data) => ({ success: true, data })));`,
      `Ajoute @UseInterceptors(WrapResponseInterceptor) juste au-dessus de @Get().`,
    ],
  },
};
