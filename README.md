# Cours NestJS Interactif (style Svelte Learn)

Apprenez NestJS directement dans le navigateur avec **16 micro-exercices en 4 chapitres** : cours à gauche, éditeur TypeScript à droite, compilation et tests HTTP réels sur votre backend local.

## Démarrer (2 terminaux)

**1. Le backend + runner playground (`localhost:3000` et `localhost:3001`) :**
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

## Programme (4 chapitres — 16 exercices)

1. **Bases HTTP** : `@Get`, `@Param` & `@Query`, `@Post` & `@Body`, `@HttpCode` & Exceptions
2. **Architecture NestJS** : Services & DI, Modules & `imports`, `exports` entre modules, Provider `useValue` (`@Inject`)
3. **CRUD & API** : Créer & Lister, Modifier & Supprimer (`404`), Filtrage par Query, Sous-ressources (`/authors/:id/books`)
4. **Pipeline avancé** : `ParseIntPipe`, Pipe de validation custom, Guard (`CanActivate`), Interceptor (`NestInterceptor`)
