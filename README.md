# Cours NestJS Interactif (style Svelte Learn)

Apprenez NestJS directement dans le navigateur avec **36 micro-exercices en 9 chapitres** : cours à gauche, éditeur TypeScript à droite, compilation et tests HTTP réels sur votre backend local.

## Démarrer (2 terminaux)

**Première fois seulement** (crée la base SQLite `backend/prisma/dev.db`) :
```powershell
cd D:\www\coursNestJS\backend
npx prisma migrate dev
```

**1. Le backend + runner playground (`localhost:3000`, `localhost:3001`) et la doc Swagger (`localhost:3000/api`) :**
```powershell
cd D:\www\coursNestJS\backend
npm run start:dev
```

**2. L'interface web Angular (`localhost:4200`) :**
```powershell
cd D:\www\coursNestJS\frontend
npm start
```

Ouvrez ensuite **`http://localhost:4200`**.

## Programme (9 chapitres — 36 exercices)

0. **Bases JS & TypeScript** (prérequis) : variables, fonctions fléchées, objets et tableaux (`map`, `filter`, `find`), classes, modules `import`/`export`, `async`/`await`, types, décorateurs
1. **Bases HTTP** : `@Get`, `@Param` & `@Query`, `@Post` & `@Body`, `@HttpCode` & Exceptions
2. **Architecture NestJS** : Services & DI, Modules & `imports`, `exports` entre modules, Provider `useValue` (`@Inject`)
3. **CRUD & API** : Créer & Lister, Modifier & Supprimer (`404`), Filtrage par Query, Sous-ressources (`/authors/:id/books`)
4. **Pipeline avancé** : `ParseIntPipe`, Pipe de validation custom, Guard (`CanActivate`), Interceptor (`NestInterceptor`)
5. **Validation & erreurs** : DTO validés avec `class-validator`, mise à jour partielle (`PartialType`, whitelist), Exception Filter
6. **Middlewares, config & tests** : Middleware, configuration (`@nestjs/config`), tests unitaires et e2e (Vitest, Supertest)
7. **Base de données (Prisma)** : créer, lire, modifier, supprimer et filtrer avec Prisma et SQLite
8. **Authentification & documentation** : inscription et connexion (JWT), Guard JWT, documentation Swagger
