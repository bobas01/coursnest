import { Lesson } from '../models/lesson.model';
import { asRecord, requestJson, safeFetch } from './http-helpers';

const CH7 = '7. Base de données (Prisma)';
const CH8 = '8. Authentification & documentation';

// Fichiers communs au chapitre 8 : le service d'authentification est écrit dans l'exercice ex-26
// et réutilisé tel quel dans les leçons 27 et 28.
const AUTH_SERVICE_COMPLETE = `import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hashPassword, verifyPassword } from '../auth/password.util.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(email: string, name: string, password: string) {
    const user = await this.prisma.user.create({
      data: { email, name, password: hashPassword(password) },
    });
    return { id: user.id, email: user.email, name: user.name };
  }

  async login(email: string, password: string): Promise<{ access_token: string }> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(password, user.password)) {
      throw new UnauthorizedException('Identifiants invalides');
    }
    return { access_token: await this.jwt.signAsync({ sub: user.id, email: user.email }) };
  }
}
`;

const AUTH_CONTROLLER_COMPLETE = `import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() body: { email: string; name: string; password: string }) {
    return this.auth.register(body.email, body.name, body.password);
  }

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.auth.login(body.email, body.password);
  }
}
`;

const AUTH_MODULE = `import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
  imports: [JwtModule.register({ secret: 'cours-secret', signOptions: { expiresIn: '1h' } })],
  controllers: [AuthController],
  providers: [AuthService],
})
export class SandboxModule {}
`;

export const LESSONS_PART_4: Lesson[] = [
  // =========================================================================
  // 24. PRISMA : CRÉER ET LISTER
  // =========================================================================
  {
    id: 'ex-24-prisma-create-list',
    number: 24,
    chapter: CH7,
    title: 'Prisma : créer et lister en base',
    subtitle: 'Enregistrer des tâches dans une vraie base SQLite',
    duration: '8 min',
    concept: {
      intro: `Jusqu’ici, les données étaient dans des tableaux en mémoire : elles disparaissaient au redémarrage. Prisma est un ORM : il traduit ton code TypeScript en requêtes SQL pour une base de données. Ici, la base est un fichier SQLite (prisma/dev.db). Le modèle Task est déjà décrit dans prisma/schema.prisma, et la connexion est fournie par PrismaService.`,
      keyPoints: [
        `prisma/schema.prisma décrit les tables. npx prisma migrate dev crée ou met à jour la base (à lancer une fois dans backend/ après un clone).`,
        `PrismaService est global : il suffit de l’injecter dans le constructeur de ton service.`,
        `this.prisma.task.create({ data: { title } }) insère une ligne ; this.prisma.task.findMany() lit toutes les lignes.`,
      ],
      symfonyParallel: `Comme Doctrine : $em->persist() puis flush() pour écrire, et $repository->findAll() pour lire.`,
    },
    vocabulary: [
      { term: 'ORM', definition: `Object-Relational Mapper : outil qui fait le lien entre des objets (ton code) et des tables (la base).` },
      { term: 'Prisma Client', definition: `Objet généré à partir du schéma. Il expose une propriété par modèle : prisma.task pour la table Task.` },
      { term: 'Modèle', definition: `Description d’une table dans schema.prisma. Ex : model Task { id Int ... title String }.` },
      { term: 'Migration', definition: `Fichier qui décrit une modification de la base. npx prisma migrate dev l’applique.` },
      { term: 'SQLite', definition: `Base de données stockée dans un seul fichier (ici prisma/dev.db). Aucune installation de serveur n’est nécessaire.` },
      { term: 'findMany / create', definition: `findMany() renvoie une liste de lignes. create({ data }) ajoute une ligne et la renvoie.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (une liste de livres en base) :`,
      code: `@Injectable()
export class BooksDbService {
  constructor(private readonly prisma: PrismaService) {}

  create(name: string) {
    return this.prisma.task.create({ data: { title: name } });
  }

  findAll() {
    return this.prisma.task.findMany();
  }
}`,
    },
    mission: {
      summary: `Crée POST /db-tasks (enregistre une tâche) et GET /db-tasks (liste les tâches) en utilisant PrismaService.`,
      steps: [
        `Ouvre tasks-db.service.ts. Dans create(title), remplace return null; par return this.prisma.task.create({ data: { title } });`,
        `Dans findAll(), remplace return []; par return this.prisma.task.findMany();`,
        `Ouvre tasks-db.controller.ts. Ajoute une méthode create(@Body() body: { title: string }) au-dessus de laquelle tu écris @Post(). Elle renvoie this.tasksDb.create(body.title).`,
        `Ajoute une méthode findAll() au-dessus de laquelle tu écris @Get(). Elle renvoie this.tasksDb.findAll().`,
        `Lance « Exécuter & Vérifier » : le test crée une tâche (201) puis vérifie qu’elle apparaît dans la liste.`,
      ],
    },
    hints: [
      `return this.prisma.task.create({ data: { title } });`,
      `return this.prisma.task.findMany();`,
    ],
    starterFiles: [
      {
        path: 'tasks-db.service.ts',
        content: `import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TasksDbService {
  constructor(private readonly prisma: PrismaService) {}

  // TODO : crée une tâche avec this.prisma.task.create({ data: { title } }) et retourne-la
  create(title: string) {
    return null;
  }

  // TODO : retourne toutes les tâches avec this.prisma.task.findMany()
  findAll() {
    return [];
  }
}
`,
      },
      {
        path: 'tasks-db.controller.ts',
        content: `import { Body, Controller, Get, Post } from '@nestjs/common';
import { TasksDbService } from './tasks-db.service.js';

@Controller('db-tasks')
export class TasksDbController {
  constructor(private readonly tasksDb: TasksDbService) {}

  // TODO : ajoute @Post() et create(@Body() body: { title: string }) qui appelle this.tasksDb.create(body.title)

  // TODO : ajoute @Get() et findAll() qui appelle this.tasksDb.findAll()
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { TasksDbController } from './tasks-db.controller.js';
import { TasksDbService } from './tasks-db.service.js';

@Module({
  controllers: [TasksDbController],
  providers: [TasksDbService],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'tasks-db.service.ts',
        content: `import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TasksDbService {
  constructor(private readonly prisma: PrismaService) {}

  create(title: string) {
    return this.prisma.task.create({ data: { title } });
  }

  findAll() {
    return this.prisma.task.findMany();
  }
}
`,
      },
      {
        path: 'tasks-db.controller.ts',
        content: `import { Body, Controller, Get, Post } from '@nestjs/common';
import { TasksDbService } from './tasks-db.service.js';

@Controller('db-tasks')
export class TasksDbController {
  constructor(private readonly tasksDb: TasksDbService) {}

  @Post()
  create(@Body() body: { title: string }) {
    return this.tasksDb.create(body.title);
  }

  @Get()
  findAll() {
    return this.tasksDb.findAll();
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { TasksDbController } from './tasks-db.controller.js';
import { TasksDbService } from './tasks-db.service.js';

@Module({
  controllers: [TasksDbController],
  providers: [TasksDbService],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const title = `Test Prisma ${Date.now()}`;
      const created = await requestJson(`${baseUrl}/db-tasks`, 'POST', { title });
      const createdBody = asRecord(created.json);
      const id = createdBody?.['id'];
      const list = await safeFetch(`${baseUrl}/db-tasks`);
      const items = Array.isArray(list.json) ? (list.json as Record<string, unknown>[]) : [];
      return [
        {
          label: 'POST /db-tasks renvoie 201 avec un id et le titre',
          passed: created.status === 201 && typeof id === 'number' && createdBody?.['title'] === title,
          detail: created.status === 201 ? `Reçu : ${created.text}` : `Attendu 201, reçu ${created.status}.`,
        },
        {
          label: 'GET /db-tasks renvoie la tâche créée',
          passed: list.status === 200 && items.some((item) => item['id'] === id),
          detail: list.status === 200 ? `${items.length} tâche(s) en base.` : `Statut ${list.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 25. PRISMA : CRUD COMPLET & FILTRE
  // =========================================================================
  {
    id: 'ex-25-prisma-crud',
    number: 25,
    chapter: CH7,
    title: 'Prisma : lire, modifier, supprimer, filtrer',
    subtitle: 'findUnique, update, delete et where pour compléter le CRUD',
    duration: '9 min',
    concept: {
      intro: `Le CRUD complet utilise quatre opérations : Create, Read, Update, Delete. Avec Prisma, on cherche une ligne par son id avec findUnique({ where: { id } }). Si elle n’existe pas, on lève une NotFoundException (404). where sert aussi à filtrer une liste : findMany({ where: { done: true } }).`,
      keyPoints: [
        `findUnique({ where: { id } }) renvoie la ligne, ou null si elle n’existe pas.`,
        `Vérifier l’existence avant update ou delete évite une erreur interne de Prisma.`,
        `where: { done } filtre la liste ; si done vaut undefined, on veut tout (where vide).`,
      ],
    },
    vocabulary: [
      { term: 'CRUD', definition: `Create (créer), Read (lire), Update (modifier), Delete (supprimer). Les quatre opérations de base d’une API.` },
      { term: 'findUnique', definition: `Cherche une seule ligne grâce à un champ unique (ici l’id). Renvoie null si elle n’existe pas.` },
      { term: 'update / delete', definition: `update({ where, data }) modifie une ligne ; delete({ where }) la supprime.` },
      { term: 'where', definition: `Condition de sélection : { id: 3 } cible une ligne, { done: true } filtre une liste.` },
      { term: 'null', definition: `Valeur « vide » renvoyée quand on ne trouve rien.` },
      { term: 'ParseIntPipe', definition: `Pipe qui convertit l’id de l’URL en nombre (vu au chapitre 4, Pipeline avancé).` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (chercher et supprimer un livre) :`,
      code: `async findOne(id: number) {
  const book = await this.prisma.task.findUnique({ where: { id } });
  if (!book) {
    throw new NotFoundException('Livre introuvable');
  }
  return book;
}

async remove(id: number) {
  await this.findOne(id);
  await this.prisma.task.delete({ where: { id } });
  return { deleted: true };
}`,
    },
    mission: {
      summary: `Complète findOne, update, remove et findFiltered dans TasksDbService avec Prisma.`,
      steps: [
        `findOne(id) : cherche la tâche avec this.prisma.task.findUnique({ where: { id } }) et stocke-la dans une constante. Si elle est null, lance throw new NotFoundException('Tâche introuvable'). Sinon, retourne-la.`,
        `update(id, data) : appelle d’abord await this.findOne(id) pour vérifier, puis retourne this.prisma.task.update({ where: { id }, data }).`,
        `remove(id) : appelle await this.findOne(id), puis await this.prisma.task.delete({ where: { id } }), puis retourne { deleted: true }.`,
        `findFiltered(done) : retourne this.prisma.task.findMany({ where: done === undefined ? {} : { done } }).`,
        `Lance « Exécuter & Vérifier » : le test crée, modifie, filtre, supprime une tâche, puis vérifie le 404.`,
      ],
    },
    hints: [
      `const task = await this.prisma.task.findUnique({ where: { id } }); if (!task) throw new NotFoundException('Tâche introuvable'); return task;`,
      `return this.prisma.task.findMany({ where: done === undefined ? {} : { done } });`,
    ],
    starterFiles: [
      {
        path: 'tasks-db.service.ts',
        content: `import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TasksDbService {
  constructor(private readonly prisma: PrismaService) {}

  create(title: string) {
    return this.prisma.task.create({ data: { title } });
  }

  findAll() {
    return this.prisma.task.findMany();
  }

  // TODO : cherche la tâche avec findUnique({ where: { id } }) ; si elle est null, lance NotFoundException
  async findOne(id: number) {
    return null;
  }

  // TODO : vérifie avec await this.findOne(id), puis retourne this.prisma.task.update({ where: { id }, data })
  async update(id: number, data: { title?: string; done?: boolean }) {
    return null;
  }

  // TODO : vérifie avec await this.findOne(id), supprime avec this.prisma.task.delete({ where: { id } }), retourne { deleted: true }
  async remove(id: number) {
    return null;
  }

  // TODO : si done est undefined, renvoie tout ; sinon filtre avec where: { done }
  findFiltered(done?: boolean) {
    return [];
  }
}
`,
      },
      {
        path: 'tasks-db.controller.ts',
        content: `import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { TasksDbService } from './tasks-db.service.js';

@Controller('db-tasks')
export class TasksDbController {
  constructor(private readonly tasksDb: TasksDbService) {}

  @Post()
  create(@Body() body: { title: string }) {
    return this.tasksDb.create(body.title);
  }

  @Get()
  findAll(@Query('done') done?: string) {
    // done vaut 'true', 'false' ou undefined ; on le convertit en booléen (ou undefined)
    const filter = done === undefined ? undefined : done === 'true';
    return this.tasksDb.findFiltered(filter);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tasksDb.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: { title?: string; done?: boolean }) {
    return this.tasksDb.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tasksDb.remove(id);
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { TasksDbController } from './tasks-db.controller.js';
import { TasksDbService } from './tasks-db.service.js';

@Module({
  controllers: [TasksDbController],
  providers: [TasksDbService],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'tasks-db.service.ts',
        content: `import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TasksDbService {
  constructor(private readonly prisma: PrismaService) {}

  create(title: string) {
    return this.prisma.task.create({ data: { title } });
  }

  findAll() {
    return this.prisma.task.findMany();
  }

  async findOne(id: number) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException('Tâche introuvable');
    }
    return task;
  }

  async update(id: number, data: { title?: string; done?: boolean }) {
    await this.findOne(id);
    return this.prisma.task.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.task.delete({ where: { id } });
    return { deleted: true };
  }

  findFiltered(done?: boolean) {
    return this.prisma.task.findMany({ where: done === undefined ? {} : { done } });
  }
}
`,
      },
      {
        path: 'tasks-db.controller.ts',
        content: `import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { TasksDbService } from './tasks-db.service.js';

@Controller('db-tasks')
export class TasksDbController {
  constructor(private readonly tasksDb: TasksDbService) {}

  @Post()
  create(@Body() body: { title: string }) {
    return this.tasksDb.create(body.title);
  }

  @Get()
  findAll(@Query('done') done?: string) {
    const filter = done === undefined ? undefined : done === 'true';
    return this.tasksDb.findFiltered(filter);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tasksDb.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: { title?: string; done?: boolean }) {
    return this.tasksDb.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tasksDb.remove(id);
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { TasksDbController } from './tasks-db.controller.js';
import { TasksDbService } from './tasks-db.service.js';

@Module({
  controllers: [TasksDbController],
  providers: [TasksDbService],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const created = await requestJson(`${baseUrl}/db-tasks`, 'POST', { title: `CRUD ${Date.now()}` });
      const id = asRecord(created.json)?.['id'];
      const updated = await requestJson(`${baseUrl}/db-tasks/${id}`, 'PATCH', { done: true });
      const filtered = await safeFetch(`${baseUrl}/db-tasks?done=true`);
      const filteredItems = Array.isArray(filtered.json) ? (filtered.json as Record<string, unknown>[]) : [];
      const deleted = await requestJson(`${baseUrl}/db-tasks/${id}`, 'DELETE');
      const missing = await safeFetch(`${baseUrl}/db-tasks/${id}`);
      return [
        {
          label: 'PATCH /db-tasks/:id modifie done à true',
          passed: updated.status === 200 && asRecord(updated.json)?.['done'] === true,
          detail: `Statut ${updated.status}, reçu : ${updated.text || '(vide)'}`,
        },
        {
          label: 'GET /db-tasks?done=true contient la tâche',
          passed: filtered.status === 200 && filteredItems.some((item) => item['id'] === id),
          detail: `Statut ${filtered.status}.`,
        },
        {
          label: 'DELETE /db-tasks/:id renvoie 200',
          passed: deleted.status === 200,
          detail: `Statut ${deleted.status}.`,
        },
        {
          label: 'La tâche supprimée renvoie 404',
          passed: missing.status === 404,
          detail: `Attendu 404, reçu ${missing.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 26. AUTH : INSCRIPTION & CONNEXION (JWT)
  // =========================================================================
  {
    id: 'ex-26-auth-register-login',
    number: 26,
    chapter: CH8,
    title: 'Inscription et connexion (JWT)',
    subtitle: 'Vérifier un mot de passe et renvoyer un token signé',
    duration: '9 min',
    concept: {
      intro: `Un utilisateur s’inscrit : son mot de passe est haché et jamais stocké en clair. Puis il se connecte : si le mot de passe est bon, le serveur renvoie un token JWT signé. Le client renverra ce token à chaque requête protégée. Pour ce cours, la clé de signature est écrite dans le code ; dans un vrai projet, elle serait dans une variable d’environnement.`,
      keyPoints: [
        `hashPassword() et verifyPassword() (déjà fournis) gèrent le hachage. Le mot de passe en clair n’est jamais enregistré.`,
        `prisma.user.findUnique({ where: { email } }) cherche l’utilisateur par son email.`,
        `jwt.signAsync({ sub, email }) crée le token ; sub (subject) contient l’id de l’utilisateur.`,
      ],
      symfonyParallel: `Comme le composant Security de Symfony : un UserPasswordHasher vérifie le mot de passe, puis un token est créé pour la session.`,
    },
    vocabulary: [
      { term: 'Hachage', definition: `Transformation à sens unique d’un mot de passe. On compare des hachages, on ne « déchiffre » jamais le mot de passe.` },
      { term: 'JWT (JSON Web Token)', definition: `Token signé qui contient des informations (ex : l’id de l’utilisateur). Il ressemble à xxxx.yyyy.zzzz.` },
      { term: 'Signature', definition: `Empreinte calculée avec une clé secrète. Si quelqu’un modifie le token, la signature ne correspond plus.` },
      { term: 'sub (subject)', definition: `Champ standard d’un JWT qui identifie l’utilisateur, ici son id.` },
      { term: 'JwtService / signAsync', definition: `Service de @nestjs/jwt. signAsync(payload) crée le token à partir d’un objet.` },
      { term: '401 Unauthorized', definition: `Réponse quand les identifiants sont faux ou quand il manque une authentification.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (créer un token pour un membre) :`,
      code: `async login(email: string) {
  const member = await this.prisma.user.findUnique({ where: { email } });
  if (!member) {
    throw new UnauthorizedException('Inconnu');
  }
  return { token: await this.jwt.signAsync({ sub: member.id }) };
}`,
    },
    mission: {
      summary: `Complète login() dans AuthService et ajoute la route POST /auth/login dans AuthController.`,
      steps: [
        `Ouvre auth.service.ts. Dans login(), remplace le throw new Error('TODO') par : const user = await this.prisma.user.findUnique({ where: { email } });`,
        `Juste après, écris : if (!user || !verifyPassword(password, user.password)) { throw new UnauthorizedException('Identifiants invalides'); }`,
        `Termine login() par : return { access_token: await this.jwt.signAsync({ sub: user.id, email: user.email }) };`,
        `Ouvre auth.controller.ts. Ajoute une méthode login(@Body() body: { email: string; password: string }) au-dessus de laquelle tu écris @Post('login'). Elle renvoie this.auth.login(body.email, body.password).`,
        `Lance « Exécuter & Vérifier » : le test vérifie l’inscription, la connexion (token) et le refus d’un mauvais mot de passe.`,
      ],
    },
    hints: [
      `const user = await this.prisma.user.findUnique({ where: { email } });`,
      `return { access_token: await this.jwt.signAsync({ sub: user.id, email: user.email }) };`,
    ],
    starterFiles: [
      {
        path: 'auth.service.ts',
        content: `import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hashPassword, verifyPassword } from '../auth/password.util.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  // Déjà écrit : crée l’utilisateur avec un mot de passe haché
  async register(email: string, name: string, password: string) {
    const user = await this.prisma.user.create({
      data: { email, name, password: hashPassword(password) },
    });
    return { id: user.id, email: user.email, name: user.name };
  }

  // TODO : 1) cherche l’utilisateur avec this.prisma.user.findUnique({ where: { email } })
  // TODO : 2) si l’utilisateur n’existe pas OU si verifyPassword(password, user.password) est faux,
  //           lance new UnauthorizedException('Identifiants invalides')
  // TODO : 3) sinon renvoie { access_token: await this.jwt.signAsync({ sub: user.id, email: user.email }) }
  async login(email: string, password: string): Promise<{ access_token: string }> {
    throw new Error('TODO');
  }
}
`,
      },
      {
        path: 'auth.controller.ts',
        content: `import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() body: { email: string; name: string; password: string }) {
    return this.auth.register(body.email, body.name, body.password);
  }

  // TODO : ajoute @Post('login') et login(@Body() body: { email: string; password: string }) qui appelle this.auth.login(body.email, body.password)
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: AUTH_MODULE,
      },
    ],
    solutionFiles: [
      {
        path: 'auth.service.ts',
        content: AUTH_SERVICE_COMPLETE,
      },
      {
        path: 'auth.controller.ts',
        content: AUTH_CONTROLLER_COMPLETE,
      },
      {
        path: 'sandbox.module.ts',
        content: AUTH_MODULE,
      },
    ],
    runChecks: async (baseUrl) => {
      const email = `alex${Date.now()}@test.fr`;
      const register = await requestJson(`${baseUrl}/auth/register`, 'POST', {
        email,
        name: 'Alex',
        password: 'secret123',
      });
      const registerBody = asRecord(register.json);
      const login = await requestJson(`${baseUrl}/auth/login`, 'POST', { email, password: 'secret123' });
      const token = asRecord(login.json)?.['access_token'];
      const wrong = await requestJson(`${baseUrl}/auth/login`, 'POST', { email, password: 'mauvais' });
      return [
        {
          label: 'POST /auth/register renvoie 201 sans le mot de passe',
          passed: register.status === 201 && registerBody?.['email'] === email && registerBody?.['password'] === undefined,
          detail: `Statut ${register.status}, reçu : ${register.text || '(vide)'}`,
        },
        {
          label: 'POST /auth/login avec le bon mot de passe renvoie un access_token (JWT)',
          passed:
            (login.status === 200 || login.status === 201) &&
            typeof token === 'string' &&
            token.split('.').length === 3,
          detail: `Statut ${login.status}.`,
        },
        {
          label: 'Mauvais mot de passe : renvoie 401',
          passed: wrong.status === 401,
          detail: `Attendu 401, reçu ${wrong.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 27. AUTH : GUARD JWT
  // =========================================================================
  {
    id: 'ex-27-auth-guard',
    number: 27,
    chapter: CH8,
    title: 'Protéger une route avec un Guard JWT',
    subtitle: 'Lire le token dans l’en-tête Authorization',
    duration: '9 min',
    concept: {
      intro: `Une route protégée n’accepte que les requêtes qui envoient un token valide dans l’en-tête Authorization : Bearer <token>. Un guard vérifie ce token avant la route. Si le token est valide, il laisse passer la requête et place les infos de l’utilisateur dans req.user. Sinon, il renvoie 401.`,
      keyPoints: [
        `L’en-tête Authorization: Bearer <token> transporte le token. Le mot Bearer est suivi d’un espace.`,
        `jwt.verifyAsync(token) vérifie la signature et la date d’expiration ; il lève une erreur si le token est faux.`,
        `@UseGuards(JwtAuthGuard) protège la route ; req.user contient le contenu du token (sub, email...).`,
      ],
      symfonyParallel: `Comme #[IsGranted] en Symfony, mais la vérification se fait à partir d’un token JWT envoyé dans l’en-tête.`,
    },
    vocabulary: [
      { term: 'Authorization (en-tête)', definition: `En-tête HTTP qui transporte les identifiants. Pour un JWT : Authorization: Bearer <token>.` },
      { term: 'Bearer', definition: `Mot qui indique que le token suit. Il est séparé du token par un espace.` },
      { term: 'split(\' \')', definition: `Découpe un texte aux espaces : 'Bearer abc'.split(' ')[1] vaut 'abc'.` },
      { term: 'Guard (garde)', definition: `Classe qui décide si la route peut être exécutée. Elle renvoie true (oui) ou lève une exception (non).` },
      { term: 'req.user', definition: `Propriété ajoutée à la requête par le guard, contenant les infos du token.` },
      { term: 'try / catch', definition: `Bloc qui permet d’attraper une erreur. Ici, un token invalide déclenche une erreur qu’on transforme en 401.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (lire un en-tête personnalisé) :`,
      code: `canActivate(context: ExecutionContext): boolean {
  const req = context.switchToHttp().getRequest();
  const key = req.headers['x-club-key'];
  if (key !== 'abc') {
    throw new UnauthorizedException();
  }
  return true;
}`,
    },
    mission: {
      summary: `Écris le guard JwtAuthGuard et protège la route GET /me avec @UseGuards(JwtAuthGuard).`,
      steps: [
        `Ouvre jwt-auth.guard.ts. Dans canActivate(), suis les étapes TODO : lis req.headers['authorization'], vérifie qu’il commence par 'Bearer ', découpe le token avec split(' ')[1].`,
        `Dans un try/catch, appelle req.user = await this.jwt.verifyAsync(token). En cas d’erreur, lance new UnauthorizedException().`,
        `Remplace return false; par return true; à la fin de canActivate().`,
        `Ouvre me.controller.ts. Au-dessus de me(), ajoute @UseGuards(JwtAuthGuard) (déjà importé).`,
        `Lance « Exécuter & Vérifier » : le test appelle GET /me sans token (401), puis avec le token obtenu au login (200).`,
      ],
    },
    hints: [
      `const header = req.headers['authorization']; if (!header || !header.startsWith('Bearer ')) throw new UnauthorizedException();`,
      `req.user = await this.jwt.verifyAsync(header.split(' ')[1]);`,
    ],
    starterFiles: [
      {
        path: 'jwt-auth.guard.ts',
        content: `import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    // TODO :
    // 1) const header: string | undefined = req.headers['authorization'];
    // 2) si header est absent ou ne commence pas par 'Bearer ', lance new UnauthorizedException()
    // 3) const token = header.split(' ')[1];
    // 4) try { req.user = await this.jwt.verifyAsync(token); } catch { throw new UnauthorizedException(); }
    // 5) remplace le return false ci-dessous par return true;
    return false;
  }
}
`,
      },
      {
        path: 'me.controller.ts',
        content: `import { Controller, Get, Req } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from './jwt-auth.guard.js';

@Controller('me')
export class MeController {
  // TODO : ajoute @UseGuards(JwtAuthGuard) au-dessus de me()
  @Get()
  me(@Req() req: Request & { user?: unknown }) {
    return { user: req.user };
  }
}
`,
      },
      {
        path: 'auth.service.ts',
        content: AUTH_SERVICE_COMPLETE,
      },
      {
        path: 'auth.controller.ts',
        content: AUTH_CONTROLLER_COMPLETE,
      },
      {
        path: 'sandbox.module.ts',
        content: AUTH_MODULE.replace(
          'controllers: [AuthController],',
          'controllers: [AuthController, MeController],',
        )
          .replace(
            `import { AuthService } from './auth.service.js';`,
            `import { AuthService } from './auth.service.js';\nimport { MeController } from './me.controller.js';`,
          ),
      },
    ],
    solutionFiles: [
      {
        path: 'jwt-auth.guard.ts',
        content: `import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const header: string | undefined = req.headers['authorization'];
    if (!header || !header.startsWith('Bearer ')) {
      throw new UnauthorizedException();
    }
    const token = header.split(' ')[1];
    try {
      req.user = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }
}
`,
      },
      {
        path: 'me.controller.ts',
        content: `import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from './jwt-auth.guard.js';

@Controller('me')
export class MeController {
  @UseGuards(JwtAuthGuard)
  @Get()
  me(@Req() req: Request & { user?: unknown }) {
    return { user: req.user };
  }
}
`,
      },
      {
        path: 'auth.service.ts',
        content: AUTH_SERVICE_COMPLETE,
      },
      {
        path: 'auth.controller.ts',
        content: AUTH_CONTROLLER_COMPLETE,
      },
      {
        path: 'sandbox.module.ts',
        content: AUTH_MODULE.replace(
          'controllers: [AuthController],',
          'controllers: [AuthController, MeController],',
        ).replace(
          `import { AuthService } from './auth.service.js';`,
          `import { AuthService } from './auth.service.js';\nimport { MeController } from './me.controller.js';`,
        ),
      },
    ],
    runChecks: async (baseUrl) => {
      const email = `guard${Date.now()}@test.fr`;
      await requestJson(`${baseUrl}/auth/register`, 'POST', { email, name: 'Guard', password: 'secret123' });
      const login = await requestJson(`${baseUrl}/auth/login`, 'POST', { email, password: 'secret123' });
      const token = asRecord(login.json)?.['access_token'];
      const withoutToken = await safeFetch(`${baseUrl}/me`);
      const withToken = await requestJson(`${baseUrl}/me`, 'GET', undefined, {
        Authorization: `Bearer ${String(token)}`,
      });
      const user = asRecord(asRecord(withToken.json)?.['user']);
      return [
        {
          label: 'GET /me sans token renvoie 401',
          passed: withoutToken.status === 401,
          detail: `Attendu 401, reçu ${withoutToken.status}.`,
        },
        {
          label: 'GET /me avec le token renvoie 200 et l’email de l’utilisateur',
          passed: withToken.status === 200 && user?.['email'] === email,
          detail: `Statut ${withToken.status}, reçu : ${withToken.text || '(vide)'}`,
        },
      ];
    },
  },

  // =========================================================================
  // 28. SWAGGER / OPENAPI
  // =========================================================================
  {
    id: 'ex-28-swagger',
    number: 28,
    chapter: CH8,
    title: 'Documenter son API avec Swagger',
    subtitle: 'Ajouter des descriptions que Swagger affiche automatiquement',
    duration: '7 min',
    concept: {
      intro: `Swagger (OpenAPI) crée une documentation interactive à partir de ton code. Les décorateurs @ApiTags, @ApiOperation et @ApiProperty ajoutent des descriptions. La documentation est disponible sur http://localhost:3000/api pendant que le back tourne (le fichier de description est sur /api-json).`,
      keyPoints: [
        `@ApiTags('products') regroupe les routes d’un controller dans une même section.`,
        `@ApiOperation({ summary: '...' }) donne le titre d’une route.`,
        `@ApiProperty() sur les champs d’un DTO décrit chaque champ dans la documentation.`,
      ],
      symfonyParallel: `Comme NelmioApiDoc en Symfony : les annotations du code servent à générer la documentation de l’API.`,
    },
    vocabulary: [
      { term: 'Swagger / OpenAPI', definition: `Format standard qui décrit une API (routes, paramètres, réponses). Swagger UI l’affiche dans une page web.` },
      { term: 'Décorateur de documentation', definition: `Décorateur @Api... qui ajoute une information lisible pour la documentation, sans changer le comportement de la route.` },
      { term: '@ApiTags', definition: `Donne un nom de groupe aux routes d’un controller.` },
      { term: '@ApiProperty', definition: `Décrit un champ d’un DTO : son exemple, son type, s’il est obligatoire.` },
      { term: 'components.schemas', definition: `Partie du document OpenAPI qui contient la description de chaque DTO.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un DTO de livre) :`,
      code: `import { ApiProperty } from '@nestjs/swagger';

export class CreateBookDto {
  @ApiProperty({ example: 'Dune' })
  title: string;
}

// Dans le controller :
// @ApiTags('books')
// @ApiOperation({ summary: 'Ajouter un livre' })
// @Post()`,
    },
    mission: {
      summary: `Documente POST /products : un tag « products », un résumé « Créer un produit », et les champs du DTO.`,
      steps: [
        `Ouvre product.dto.ts. Au-dessus de name, écris @ApiProperty({ example: 'Clavier' }). Au-dessus de price, écris @ApiProperty({ example: 49.9 }).`,
        `Ouvre products.controller.ts. Au-dessus de la classe, écris @ApiTags('products') (l’import est déjà là).`,
        `Au-dessus de @Post(), écris @ApiOperation({ summary: 'Créer un produit' }).`,
        `Lance « Exécuter & Vérifier » : le test lit la documentation générée sur /api-json et vérifie le tag, le résumé et le DTO.`,
        `Pour voir la page, ouvre http://localhost:3000/api dans ton navigateur.`,
      ],
    },
    hints: [
      `@ApiProperty({ example: 'Clavier' }) name: string;`,
      `@ApiTags('products') sur la classe ; @ApiOperation({ summary: 'Créer un produit' }) sur la méthode.`,
    ],
    starterFiles: [
      {
        path: 'product.dto.ts',
        content: `import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  // TODO : ajoute @ApiProperty({ example: 'Clavier' }) au-dessus de name
  name: string;

  // TODO : ajoute @ApiProperty({ example: 49.9 }) au-dessus de price
  price: number;
}
`,
      },
      {
        path: 'products.controller.ts',
        content: `import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateProductDto } from './product.dto.js';

// TODO : ajoute @ApiTags('products') au-dessus de la classe
@Controller('products')
export class ProductsController {
  // TODO : ajoute @ApiOperation({ summary: 'Créer un produit' }) au-dessus de @Post()
  @Post()
  create(@Body() body: CreateProductDto) {
    return { created: true, name: body.name, price: body.price };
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
        path: 'product.dto.ts',
        content: `import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'Clavier' })
  name: string;

  @ApiProperty({ example: 49.9 })
  price: number;
}
`,
      },
      {
        path: 'products.controller.ts',
        content: `import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateProductDto } from './product.dto.js';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  @ApiOperation({ summary: 'Créer un produit' })
  @Post()
  create(@Body() body: CreateProductDto) {
    return { created: true, name: body.name, price: body.price };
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
      const res = await safeFetch(`${baseUrl}/api-json`);
      const doc = asRecord(res.json);
      const paths = asRecord(doc?.['paths']);
      const post = asRecord(asRecord(paths?.['/products'])?.['post']);
      const schemas = asRecord(asRecord(doc?.['components'])?.['schemas']);
      const dtoProps = asRecord(asRecord(schemas?.['CreateProductDto'])?.['properties']);
      const tags = post?.['tags'];
      return [
        {
          label: 'La documentation est disponible (GET /api-json)',
          passed: res.status === 200 && doc !== null,
          detail: `Statut ${res.status}.`,
        },
        {
          label: 'POST /products a le résumé « Créer un produit »',
          passed: post?.['summary'] === 'Créer un produit',
          detail: `Reçu : ${String(post?.['summary'] ?? '(aucun)')}`,
        },
        {
          label: 'POST /products appartient au tag « products »',
          passed: Array.isArray(tags) && tags.includes('products'),
          detail: `Tags reçus : ${Array.isArray(tags) ? tags.join(', ') : '(aucun)'}`,
        },
        {
          label: 'Le DTO CreateProductDto documente name et price',
          passed: dtoProps !== null && 'name' in dtoProps && 'price' in dtoProps,
          detail:
            dtoProps && 'name' in dtoProps && 'price' in dtoProps
              ? 'OK.'
              : 'Les champs name et price ne sont pas documentés : ajoute @ApiProperty sur chacun.',
        },
      ];
    },
  },
];
