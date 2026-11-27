import { Lesson } from '../models/lesson.model';
import { asRecord, safeFetch } from './http-helpers';

const CH3 = '3. CRUD & API';
const CH4 = '4. Pipeline avancé';

export const LESSONS_PART_2: Lesson[] = [
  // =========================================================================
  // 9. CRÉER & LISTER (POST + GET)
  // =========================================================================
  {
    id: 'ex-09-create-list',
    number: 9,
    chapter: CH3,
    title: 'Créer & Lister des tâches',
    subtitle: 'Gérer un état en mémoire dans un Service (POST + GET)',
    duration: '6 min',
    concept: {
      intro:
        'Comme un Service NestJS est un singleton, un tableau stocké dans le Service persiste entre les requêtes HTTP (tant que le serveur tourne). Parfait pour prototyper une API avant de brancher une base de données.',
      keyPoints: [
        'POST /tasks crée une tâche { id, title, done: false } et la retourne (201).',
        'GET /tasks retourne le tableau complet des tâches.',
      ],
    },
    mission: {
      summary: 'Implémente create() dans TasksService et les routes POST /tasks et GET /tasks.',
      steps: [
        'Dans tasks.service.ts, complète create(title: string) pour créer { id: this.nextId++, title, done: false }, l’ajouter à this.tasks et la retourner.',
        'Dans tasks.controller.ts, expose @Get() findAll() et @Post() create(@Body() body: { title: string }).',
      ],
    },
    hints: [
      'const task = { id: this.nextId++, title, done: false }; this.tasks.push(task); return task;',
      'Dans TasksController : @Post() create(@Body() body: { title: string }) { return this.tasksService.create(body.title); }',
    ],
    starterFiles: [
      {
        path: 'tasks.service.ts',
        content: `import { Injectable } from '@nestjs/common';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

@Injectable()
export class TasksService {
  private tasks: Task[] = [];
  private nextId = 1;

  findAll(): Task[] {
    return this.tasks;
  }

  create(title: string): Task {
    // TODO : crée la tâche { id: this.nextId++, title, done: false }, ajoute-la et retourne-la
    return { id: 0, title, done: false };
  }
}
`,
      },
      {
        path: 'tasks.controller.ts',
        content: `import { Body, Controller, Get, Post } from '@nestjs/common';
import { TasksService } from './tasks.service.js';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll() {
    return this.tasksService.findAll();
  }

  // TODO : ajoute @Post() create(@Body() body: { title: string })
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

@Module({
  controllers: [TasksController],
  providers: [TasksService],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'tasks.service.ts',
        content: `import { Injectable } from '@nestjs/common';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

@Injectable()
export class TasksService {
  private tasks: Task[] = [];
  private nextId = 1;

  findAll(): Task[] {
    return this.tasks;
  }

  create(title: string): Task {
    const task: Task = { id: this.nextId++, title, done: false };
    this.tasks.push(task);
    return task;
  }
}
`,
      },
      {
        path: 'tasks.controller.ts',
        content: `import { Body, Controller, Get, Post } from '@nestjs/common';
import { TasksService } from './tasks.service.js';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll() {
    return this.tasksService.findAll();
  }

  @Post()
  create(@Body() body: { title: string }) {
    return this.tasksService.create(body.title);
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

@Module({
  controllers: [TasksController],
  providers: [TasksService],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const title = `Tâche-${Date.now()}`;
      const post = await safeFetch(`${baseUrl}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });
      const created = asRecord(post.json);
      const list = await safeFetch(`${baseUrl}/tasks`);
      const found = Array.isArray(list.json) && list.json.some((t) => asRecord(t)?.['title'] === title);

      return [
        {
          label: 'POST /tasks renvoie 201 avec { id, title, done: false }',
          passed:
            post.status === 201 &&
            typeof created?.['id'] === 'number' &&
            created['id'] >= 1 &&
            created['title'] === title &&
            created['done'] === false,
          detail: `Statut ${post.status}, reçu : ${post.text}`,
        },
        {
          label: 'GET /tasks contient la tâche créée',
          passed: list.status === 200 && found,
          detail: found ? 'Tâche retrouvée.' : `Reçu : ${list.text}`,
        },
      ];
    },
  },

  // =========================================================================
  // 10. CRUD COMPLET (PATCH + DELETE + 404)
  // =========================================================================
  {
    id: 'ex-10-crud-full',
    number: 10,
    chapter: CH3,
    title: 'Modifier & Supprimer (CRUD + 404)',
    subtitle: 'Compléter @Patch(\':id\') et @Delete(\':id\') avec NotFoundException',
    duration: '7 min',
    concept: {
      intro:
        'Pour modifier partiellement une ressource on utilise @Patch(\':id\'), et @Delete(\':id\') pour la supprimer. Si l’id n’existe pas, on lève NotFoundException.',
      keyPoints: [
        'Réutilise findOne(id) dans update() pour factoriser le check 404.',
        'Attention : @Param(\'id\') est une string par défaut -> convertis avec Number(id).',
      ],
    },
    mission: {
      summary: 'Complète update() et remove() dans TasksService (le controller est déjà branché).',
      steps: [
        'Dans tasks.service.ts, complète update(id, dto) : trouve la tâche (404 sinon), met à jour title et/ou done, et la retourne.',
        'Complète remove(id) : supprime la tâche (404 sinon) et retourne { deleted: true }.',
      ],
    },
    hints: [
      'Dans update() : const task = this.findOne(id); if (dto.done !== undefined) task.done = dto.done; return task;',
      'Dans remove() : const idx = this.tasks.findIndex((t) => t.id === id); if (idx === -1) throw new NotFoundException(); this.tasks.splice(idx, 1);',
    ],
    starterFiles: [
      {
        path: 'tasks.service.ts',
        content: `import { Injectable, NotFoundException } from '@nestjs/common';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

@Injectable()
export class TasksService {
  private tasks: Task[] = [
    { id: 1, title: 'Apprendre NestJS', done: false },
  ];

  findOne(id: number): Task {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) throw new NotFoundException(\`Tâche #\${id} introuvable\`);
    return task;
  }

  update(id: number, dto: Partial<Pick<Task, 'title' | 'done'>>): Task {
    // TODO : mets à jour la tâche (ou 404 si absente)
    return this.findOne(id);
  }

  remove(id: number) {
    // TODO : supprime la tâche (ou 404 si absente) et retourne { deleted: true }
    return { deleted: false };
  }
}
`,
      },
      {
        path: 'tasks.controller.ts',
        content: `import { Body, Controller, Delete, Get, Param, Patch } from '@nestjs/common';
import { TasksService } from './tasks.service.js';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(Number(id));
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: { title?: string; done?: boolean }) {
    return this.tasksService.update(Number(id), dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(Number(id));
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

@Module({
  controllers: [TasksController],
  providers: [TasksService],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'tasks.service.ts',
        content: `import { Injectable, NotFoundException } from '@nestjs/common';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

@Injectable()
export class TasksService {
  private tasks: Task[] = [
    { id: 1, title: 'Apprendre NestJS', done: false },
  ];

  findOne(id: number): Task {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) throw new NotFoundException(\`Tâche #\${id} introuvable\`);
    return task;
  }

  update(id: number, dto: Partial<Pick<Task, 'title' | 'done'>>): Task {
    const task = this.findOne(id);
    if (dto.title !== undefined) task.title = dto.title;
    if (dto.done !== undefined) task.done = dto.done;
    return task;
  }

  remove(id: number) {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) throw new NotFoundException(\`Tâche #\${id} introuvable\`);
    this.tasks.splice(index, 1);
    return { deleted: true };
  }
}
`,
      },
      {
        path: 'tasks.controller.ts',
        content: `import { Body, Controller, Delete, Get, Param, Patch } from '@nestjs/common';
import { TasksService } from './tasks.service.js';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(Number(id));
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: { title?: string; done?: boolean }) {
    return this.tasksService.update(Number(id), dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(Number(id));
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

@Module({
  controllers: [TasksController],
  providers: [TasksService],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const patch = await safeFetch(`${baseUrl}/tasks/1`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done: true }),
      });
      const del = await safeFetch(`${baseUrl}/tasks/1`, { method: 'DELETE' });
      const after = await safeFetch(`${baseUrl}/tasks/1`);
      return [
        {
          label: 'PATCH /tasks/1 passe done à true',
          passed: patch.status === 200 && asRecord(patch.json)?.['done'] === true,
          detail: `Statut ${patch.status}, reçu : ${patch.text}`,
        },
        {
          label: 'DELETE /tasks/1 supprime la tâche',
          passed: del.status === 200 && asRecord(del.json)?.['deleted'] === true,
          detail: `Statut ${del.status}, reçu : ${del.text}`,
        },
        {
          label: 'GET /tasks/1 après suppression renvoie 404',
          passed: after.status === 404,
          detail: after.status === 404 ? 'OK (404).' : `Attendu 404, reçu ${after.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 11. FILTRAGE & RECHERCHE PAR QUERY
  // =========================================================================
  {
    id: 'ex-11-filtering',
    number: 11,
    chapter: CH3,
    title: 'Filtrage & Recherche d’une liste',
    subtitle: 'Combiner plusieurs @Query() optionnels (?category & ?maxPrice)',
    duration: '6 min',
    concept: {
      intro:
        'Dans une vraie API REST, les listes acceptent des filtres via la query string (ex: /products?category=tech&maxPrice=100). Tous les paramètres de query arrivent en string : pense à les convertir en nombre quand nécessaire.',
      keyPoints: [
        'Tu peux cumuler plusieurs @Query() ou lire tout l’objet @Query() query.',
        'Toujours traiter les filtres comme optionnels : sans filtre, on renvoie tout.',
      ],
    },
    mission: {
      summary: 'Filtre le catalogue sur GET /products selon ?category et ?maxPrice.',
      steps: [
        'Dans products.controller.ts, récupère @Query(\'category\') category?: string et @Query(\'maxPrice\') maxPrice?: string.',
        'Filtre la liste : garde uniquement la catégorie demandée si category est présent, et les prix <= Number(maxPrice) si maxPrice est présent.',
      ],
    },
    hints: [
      'Commence par let result = this.products;',
      'if (category) result = result.filter((p) => p.category === category);',
    ],
    starterFiles: [
      {
        path: 'products.controller.ts',
        content: `import { Controller, Get, Query } from '@nestjs/common';

@Controller('products')
export class ProductsController {
  private readonly products = [
    { id: 1, name: 'Clavier mécanique', category: 'tech', price: 85 },
    { id: 2, name: 'Écran 4K', category: 'tech', price: 320 },
    { id: 3, name: 'Tasse café', category: 'maison', price: 12 },
  ];

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('maxPrice') maxPrice?: string,
  ) {
    // TODO : filtre selon category et maxPrice
    return this.products;
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller.js';

@Module({
  controllers: [ProductsController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'products.controller.ts',
        content: `import { Controller, Get, Query } from '@nestjs/common';

@Controller('products')
export class ProductsController {
  private readonly products = [
    { id: 1, name: 'Clavier mécanique', category: 'tech', price: 85 },
    { id: 2, name: 'Écran 4K', category: 'tech', price: 320 },
    { id: 3, name: 'Tasse café', category: 'maison', price: 12 },
  ];

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('maxPrice') maxPrice?: string,
  ) {
    let result = this.products;
    if (category) {
      result = result.filter((p) => p.category === category);
    }
    if (maxPrice !== undefined) {
      result = result.filter((p) => p.price <= Number(maxPrice));
    }
    return result;
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller.js';

@Module({
  controllers: [ProductsController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const all = await safeFetch(`${baseUrl}/products`);
      const tech = await safeFetch(`${baseUrl}/products?category=tech`);
      const cheapTech = await safeFetch(`${baseUrl}/products?category=tech&maxPrice=100`);
      return [
        {
          label: 'GET /products renvoie les 3 produits',
          passed: all.status === 200 && Array.isArray(all.json) && all.json.length === 3,
          detail: `Reçu ${Array.isArray(all.json) ? all.json.length : 0} produit(s).`,
        },
        {
          label: 'GET /products?category=tech renvoie 2 produits',
          passed: tech.status === 200 && Array.isArray(tech.json) && tech.json.length === 2,
          detail: `Reçu ${Array.isArray(tech.json) ? tech.json.length : 0} produit(s).`,
        },
        {
          label: 'GET /products?category=tech&maxPrice=100 renvoie 1 produit (Clavier)',
          passed:
            cheapTech.status === 200 &&
            Array.isArray(cheapTech.json) &&
            cheapTech.json.length === 1 &&
            asRecord(cheapTech.json[0])?.['id'] === 1,
          detail: `Reçu : ${cheapTech.text}`,
        },
      ];
    },
  },

  // =========================================================================
  // 12. SOUS-RESSOURCES & RELATIONS (/authors/:id/books)
  // =========================================================================
  {
    id: 'ex-12-relations',
    number: 12,
    chapter: CH3,
    title: 'Sous-ressources (Auteurs & Livres)',
    subtitle: 'Exposer GET /authors/:id/books avec vérification d’existence',
    duration: '6 min',
    concept: {
      intro:
        'En REST, les relations s’expriment souvent par des routes imbriquées comme /authors/:id/books. Bonne pratique : toujours vérifier que la ressource parente existe (404 sinon) avant de filtrer les enfants.',
      keyPoints: [
        '@Get(\':id/books\') dans @Controller(\'authors\') crée /authors/:id/books.',
        'Si l’auteur n’existe pas -> NotFoundException (404), et non un tableau vide trompeur !',
      ],
    },
    mission: {
      summary: 'Ajoute la route GET /authors/:id/books qui vérifie que l’auteur existe puis renvoie ses livres.',
      steps: [
        'Dans authors.controller.ts, ajoute @Get(\':id/books\') getBooks(@Param(\'id\') id: string).',
        'Convertis authorId = Number(id). Si aucun auteur n’a cet id, lance NotFoundException.',
        'Retourne les livres dont book.authorId === authorId.',
      ],
    },
    hints: [
      'const author = this.authors.find((a) => a.id === authorId); if (!author) throw new NotFoundException();',
      'return this.books.filter((b) => b.authorId === authorId);',
    ],
    starterFiles: [
      {
        path: 'authors.controller.ts',
        content: `import { Controller, Get, NotFoundException, Param } from '@nestjs/common';

@Controller('authors')
export class AuthorsController {
  private readonly authors = [
    { id: 1, name: 'Jules Verne' },
    { id: 2, name: 'Victor Hugo' },
  ];

  private readonly books = [
    { id: 10, authorId: 1, title: 'Vingt mille lieues sous les mers' },
    { id: 11, authorId: 1, title: 'Le Tour du monde en 80 jours' },
    { id: 12, authorId: 2, title: 'Les Misérables' },
  ];

  // TODO : ajoute @Get(':id/books')
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { AuthorsController } from './authors.controller.js';

@Module({
  controllers: [AuthorsController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'authors.controller.ts',
        content: `import { Controller, Get, NotFoundException, Param } from '@nestjs/common';

@Controller('authors')
export class AuthorsController {
  private readonly authors = [
    { id: 1, name: 'Jules Verne' },
    { id: 2, name: 'Victor Hugo' },
  ];

  private readonly books = [
    { id: 10, authorId: 1, title: 'Vingt mille lieues sous les mers' },
    { id: 11, authorId: 1, title: 'Le Tour du monde en 80 jours' },
    { id: 12, authorId: 2, title: 'Les Misérables' },
  ];

  @Get(':id/books')
  getBooks(@Param('id') id: string) {
    const authorId = Number(id);
    const author = this.authors.find((a) => a.id === authorId);
    if (!author) {
      throw new NotFoundException(\`Auteur #\${authorId} introuvable\`);
    }
    return this.books.filter((b) => b.authorId === authorId);
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { AuthorsController } from './authors.controller.js';

@Module({
  controllers: [AuthorsController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const a1 = await safeFetch(`${baseUrl}/authors/1/books`);
      const a99 = await safeFetch(`${baseUrl}/authors/99/books`);
      return [
        {
          label: 'GET /authors/1/books renvoie les 2 livres de Jules Verne',
          passed: a1.status === 200 && Array.isArray(a1.json) && a1.json.length === 2,
          detail: `Statut ${a1.status}, reçu : ${a1.text}`,
        },
        {
          label: 'GET /authors/99/books renvoie 404',
          passed: a99.status === 404,
          detail: a99.status === 404 ? 'OK (404).' : `Attendu 404, reçu ${a99.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 13. PIPES INTÉGRÉS (ParseIntPipe)
  // =========================================================================
  {
    id: 'ex-13-parse-int-pipe',
    number: 13,
    chapter: CH4,
    title: 'Pipes intégrés (ParseIntPipe)',
    subtitle: 'Convertir et valider automatiquement un paramètre d’URL',
    duration: '5 min',
    concept: {
      intro:
        'Un Pipe s’exécute juste avant ton Controller pour transformer ou valider un paramètre. ParseIntPipe convertit "42" en nombre 42, et rejette automatiquement "abc" avec une erreur 400 Bad Request.',
      keyPoints: [
        'Syntaxe : @Param(\'id\', ParseIntPipe) id: number.',
        'Fini les Number(id) manuels et les NaN silencieux !',
      ],
      symfonyParallel: 'Comme un ParamConverter / requirement numérique sur une route Symfony.',
    },
    mission: {
      summary: 'Utilise ParseIntPipe sur GET /articles/:id pour retourner { id, doubled: id * 2 }.',
      steps: [
        'Ajoute ParseIntPipe dans @Param(\'id\', ParseIntPipe) id: number.',
        'Retourne { id, doubled: id * 2 }.',
      ],
    },
    hints: [
      'findOne(@Param(\'id\', ParseIntPipe) id: number) { return { id, doubled: id * 2 }; }',
    ],
    starterFiles: [
      {
        path: 'articles.controller.ts',
        content: `import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';

@Controller('articles')
export class ArticlesController {
  @Get(':id')
  // TODO : ajoute ParseIntPipe et type id en number
  findOne(@Param('id') id: string) {
    return { id, doubled: 0 };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { ArticlesController } from './articles.controller.js';

@Module({
  controllers: [ArticlesController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'articles.controller.ts',
        content: `import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';

@Controller('articles')
export class ArticlesController {
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return { id, doubled: id * 2 };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { ArticlesController } from './articles.controller.js';

@Module({
  controllers: [ArticlesController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const ok = await safeFetch(`${baseUrl}/articles/21`);
      const bad = await safeFetch(`${baseUrl}/articles/abc`);
      const body = asRecord(ok.json);
      return [
        {
          label: 'GET /articles/21 renvoie { id: 21, doubled: 42 }',
          passed: ok.status === 200 && body?.['id'] === 21 && body?.['doubled'] === 42,
          detail: `Reçu : ${ok.text}`,
        },
        {
          label: 'GET /articles/abc renvoie 400 Bad Request',
          passed: bad.status === 400,
          detail: bad.status === 400 ? 'OK (400).' : `Attendu 400, reçu ${bad.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 14. PIPE DE VALIDATION CUSTOM (PipeTransform)
  // =========================================================================
  {
    id: 'ex-14-custom-pipe',
    number: 14,
    chapter: CH4,
    title: 'Pipe de validation personnalisé',
    subtitle: 'Valider un @Body() avant qu’il n’atteigne le Controller',
    duration: '7 min',
    concept: {
      intro:
        'Tu peux créer ton propre Pipe en implémentant PipeTransform. Si les données sont invalides, tu lèves BadRequestException (400). Sinon, tu retournes la valeur (éventuellement nettoyée avec trim()/toLowerCase()).',
      keyPoints: [
        'Un Pipe custom s’applique directement sur @Body(RegisterPipe) dto.',
        'Le Controller ne reçoit que des données déjà validées et propres.',
      ],
    },
    mission: {
      summary: 'Complète RegisterPipe pour bloquer un email sans "@" ou un mot de passe < 6 caractères.',
      steps: [
        'Dans register.pipe.ts, vérifie que value.email contient \'@\' (sinon throw new BadRequestException).',
        'Vérifie que value.password a une longueur >= 6 (sinon throw new BadRequestException).',
        'Retourne { email: value.email.trim().toLowerCase(), password: value.password }.',
        'Branche RegisterPipe dans @Body(RegisterPipe) de AuthController.',
      ],
    },
    hints: [
      'if (!value?.email || !value.email.includes(\'@\')) throw new BadRequestException(\'Email invalide\');',
      'Dans auth.controller.ts : register(@Body(RegisterPipe) body: RegisterDto)',
    ],
    starterFiles: [
      {
        path: 'register.pipe.ts',
        content: `import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export interface RegisterDto {
  email: string;
  password: string;
}

@Injectable()
export class RegisterPipe implements PipeTransform {
  transform(value: Partial<RegisterDto>): RegisterDto {
    // TODO : valide email (contient '@') et password (length >= 6)
    return {
      email: value?.email ?? '',
      password: value?.password ?? '',
    };
  }
}
`,
      },
      {
        path: 'auth.controller.ts',
        content: `import { Body, Controller, Post } from '@nestjs/common';
import { RegisterPipe, type RegisterDto } from './register.pipe.js';

@Controller('register')
export class AuthController {
  @Post()
  // TODO : applique RegisterPipe dans @Body(RegisterPipe)
  register(@Body() body: RegisterDto) {
    return { registered: true, email: body.email };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';

@Module({
  controllers: [AuthController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'register.pipe.ts',
        content: `import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export interface RegisterDto {
  email: string;
  password: string;
}

@Injectable()
export class RegisterPipe implements PipeTransform {
  transform(value: Partial<RegisterDto>): RegisterDto {
    if (!value || typeof value.email !== 'string' || !value.email.includes('@')) {
      throw new BadRequestException('Email invalide');
    }
    if (typeof value.password !== 'string' || value.password.length < 6) {
      throw new BadRequestException('Mot de passe trop court (6 caractères min)');
    }
    return {
      email: value.email.trim().toLowerCase(),
      password: value.password,
    };
  }
}
`,
      },
      {
        path: 'auth.controller.ts',
        content: `import { Body, Controller, Post } from '@nestjs/common';
import { RegisterPipe, type RegisterDto } from './register.pipe.js';

@Controller('register')
export class AuthController {
  @Post()
  register(@Body(RegisterPipe) body: RegisterDto) {
    return { registered: true, email: body.email };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';

@Module({
  controllers: [AuthController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const badEmail = await safeFetch(`${baseUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'pas-un-email', password: 'secret123' }),
      });
      const badPwd = await safeFetch(`${baseUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'a@b.fr', password: '123' }),
      });
      const ok = await safeFetch(`${baseUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: '  Alex@Test.FR ', password: 'secret123' }),
      });
      return [
        {
          label: 'Email sans "@" rejeté en 400',
          passed: badEmail.status === 400,
          detail: badEmail.status === 400 ? 'OK (400).' : `Attendu 400, reçu ${badEmail.status}.`,
        },
        {
          label: 'Mot de passe < 6 caractères rejeté en 400',
          passed: badPwd.status === 400,
          detail: badPwd.status === 400 ? 'OK (400).' : `Attendu 400, reçu ${badPwd.status}.`,
        },
        {
          label: 'Données valides acceptées (201) avec email normalisé en minuscules',
          passed: ok.status === 201 && asRecord(ok.json)?.['email'] === 'alex@test.fr',
          detail: `Statut ${ok.status}, reçu : ${ok.text}`,
        },
      ];
    },
  },

  // =========================================================================
  // 15. GUARD & PROTECTION DE ROUTE (CanActivate)
  // =========================================================================
  {
    id: 'ex-15-guard',
    number: 15,
    chapter: CH4,
    title: 'Guard & Protection (@UseGuards)',
    subtitle: 'Autoriser ou bloquer une route selon un header HTTP',
    duration: '6 min',
    concept: {
      intro:
        'Un Guard s’exécute avant les Pipes et le Controller. Il implémente CanActivate : retourne true pour laisser passer, ou false (403) / throw UnauthorizedException (401) pour bloquer.',
      keyPoints: [
        'context.switchToHttp().getRequest() donne accès aux headers HTTP.',
        'En Express/Node, les noms de headers dans req.headers sont toujours en minuscules.',
        'On protège une route avec @UseGuards(ApiKeyGuard).',
      ],
      symfonyParallel: 'Équivalent d’un Voter ou #[IsGranted(...)] en Symfony.',
    },
    mission: {
      summary: 'Protège GET /secret avec ApiKeyGuard qui exige le header x-api-key: secret123.',
      steps: [
        'Dans api-key.guard.ts, vérifie que req.headers[\'x-api-key\'] === \'secret123\'. Sinon lève UnauthorizedException.',
        'Dans secret.controller.ts, ajoute @UseGuards(ApiKeyGuard) sur getSecret().',
      ],
    },
    hints: [
      'const req = context.switchToHttp().getRequest();',
      'if (req.headers[\'x-api-key\'] !== \'secret123\') throw new UnauthorizedException();',
    ],
    starterFiles: [
      {
        path: 'api-key.guard.ts',
        content: `import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{ headers: Record<string, string | undefined> }>();
    // TODO : vérifie req.headers['x-api-key'] === 'secret123'
    return true;
  }
}
`,
      },
      {
        path: 'secret.controller.ts',
        content: `import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from './api-key.guard.js';

@Controller('secret')
export class SecretController {
  // TODO : ajoute @UseGuards(ApiKeyGuard)
  @Get()
  getSecret() {
    return { secret: 'Accès autorisé !' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { SecretController } from './secret.controller.js';

@Module({
  controllers: [SecretController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'api-key.guard.ts',
        content: `import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{ headers: Record<string, string | undefined> }>();
    if (req.headers['x-api-key'] !== 'secret123') {
      throw new UnauthorizedException('Clé API invalide');
    }
    return true;
  }
}
`,
      },
      {
        path: 'secret.controller.ts',
        content: `import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from './api-key.guard.js';

@Controller('secret')
export class SecretController {
  @UseGuards(ApiKeyGuard)
  @Get()
  getSecret() {
    return { secret: 'Accès autorisé !' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { SecretController } from './secret.controller.js';

@Module({
  controllers: [SecretController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const noKey = await safeFetch(`${baseUrl}/secret`);
      const badKey = await safeFetch(`${baseUrl}/secret`, { headers: { 'x-api-key': 'nope' } });
      const goodKey = await safeFetch(`${baseUrl}/secret`, {
        headers: { 'x-api-key': 'secret123' },
      });
      return [
        {
          label: 'Sans header x-api-key -> bloqué (401/403)',
          passed: noKey.status === 401 || noKey.status === 403,
          detail: `Reçu statut ${noKey.status}.`,
        },
        {
          label: 'Mauvaise clé -> bloqué (401/403)',
          passed: badKey.status === 401 || badKey.status === 403,
          detail: `Reçu statut ${badKey.status}.`,
        },
        {
          label: 'Bonne clé (secret123) -> 200 + { secret }',
          passed: goodKey.status === 200 && typeof asRecord(goodKey.json)?.['secret'] === 'string',
          detail: `Statut ${goodKey.status}, reçu : ${goodKey.text}`,
        },
      ];
    },
  },

  // =========================================================================
  // 16. INTERCEPTOR (NestInterceptor)
  // =========================================================================
  {
    id: 'ex-16-interceptor',
    number: 16,
    chapter: CH4,
    title: 'Interceptor de réponse',
    subtitle: 'Envelopper automatiquement toutes les réponses dans { success: true, data }',
    duration: '7 min',
    concept: {
      intro:
        'Un Interceptor entoure l’exécution du Controller (avant ET après). Très utile pour logger le temps d’exécution ou uniformiser le format de toutes tes réponses JSON grâce à RxJS (map).',
      keyPoints: [
        'next.handle() exécute le Controller et renvoie un Observable de la réponse.',
        'next.handle().pipe(map((data) => ({ success: true, data }))) transforme la réponse.',
        'On l’applique avec @UseInterceptors(WrapResponseInterceptor).',
      ],
      symfonyParallel:
        'Proche d’un KernelResponse EventListener qui modifie la Response juste avant de l’envoyer.',
    },
    mission: {
      summary: 'Complète WrapResponseInterceptor pour transformer la sortie de GET /profile en { success: true, data: ... }.',
      steps: [
        'Dans wrap-response.interceptor.ts, utilise .pipe(map((data) => ({ success: true, data }))) sur next.handle().',
        'Dans profile.controller.ts, applique @UseInterceptors(WrapResponseInterceptor) sur le controller ou la méthode.',
      ],
    },
    hints: [
      'return next.handle().pipe(map((data) => ({ success: true, data })));',
      'Ajoute @UseInterceptors(WrapResponseInterceptor) juste au-dessus de @Get().',
    ],
    starterFiles: [
      {
        path: 'wrap-response.interceptor.ts',
        content: `import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class WrapResponseInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    // TODO : transforme la réponse en { success: true, data }
    return next.handle();
  }
}
`,
      },
      {
        path: 'profile.controller.ts',
        content: `import { Controller, Get, UseInterceptors } from '@nestjs/common';
import { WrapResponseInterceptor } from './wrap-response.interceptor.js';

@Controller('profile')
export class ProfileController {
  // TODO : ajoute @UseInterceptors(WrapResponseInterceptor)
  @Get()
  getProfile() {
    return { username: 'alex', role: 'dev' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller.js';

@Module({
  controllers: [ProfileController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'wrap-response.interceptor.ts',
        content: `import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class WrapResponseInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
      })),
    );
  }
}
`,
      },
      {
        path: 'profile.controller.ts',
        content: `import { Controller, Get, UseInterceptors } from '@nestjs/common';
import { WrapResponseInterceptor } from './wrap-response.interceptor.js';

@Controller('profile')
export class ProfileController {
  @UseInterceptors(WrapResponseInterceptor)
  @Get()
  getProfile() {
    return { username: 'alex', role: 'dev' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller.js';

@Module({
  controllers: [ProfileController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const res = await safeFetch(`${baseUrl}/profile`);
      const body = asRecord(res.json);
      const data = asRecord(body?.['data']);
      return [
        {
          label: 'GET /profile renvoie { success: true, data: { username: "alex", role: "dev" } }',
          passed:
            res.status === 200 &&
            body?.['success'] === true &&
            data?.['username'] === 'alex' &&
            data?.['role'] === 'dev',
          detail: `Statut ${res.status}, reçu : ${res.text}`,
        },
      ];
    },
  },
];
