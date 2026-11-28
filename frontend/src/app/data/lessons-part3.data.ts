import { Lesson } from '../models/lesson.model';
import { asRecord, requestJson, safeFetch } from './http-helpers';

const CH5 = '5. Validation & erreurs';
const CH6 = '6. Middlewares, config & tests';

// Compte les tests réussis dans la sortie de Vitest (ex : "Tests  2 passed (2)").
function countPassedTests(output: string): number {
  const match = output.match(/Tests\s+(\d+) passed/);
  return Number(match?.[1] ?? 0);
}

export const LESSONS_PART_3: Lesson[] = [
  // =========================================================================
  // 17. VALIDATION D'UN DTO
  // =========================================================================
  {
    id: 'ex-17-dto-validation',
    number: 17,
    chapter: CH5,
    title: 'Valider un DTO avec class-validator',
    subtitle: 'Refuser les données invalides avec un 400 avant d’arriver dans le Controller',
    duration: '7 min',
    concept: {
      intro: `Un DTO (Data Transfer Object) décrit les données qu’un client doit envoyer. Avec class-validator, tu écris des règles sur chaque champ (email valide, mot de passe d’au moins 6 caractères...). Un ValidationPipe applique ces règles avant ton code : si une règle n’est pas respectée, NestJS répond 400 et ta méthode n’est jamais appelée.`,
      keyPoints: [
        `Un DTO est une classe (pas une interface) : à l’exécution, class-validator a besoin de la classe pour lire les règles.`,
        `Les règles s’écrivent comme des décorateurs : @IsEmail(), @IsString(), @MinLength(6).`,
        `@Body(new ValidationPipe()) déclenche la vérification avant l’appel de la méthode.`,
      ],
      symfonyParallel: `Comme les contraintes @Assert de Symfony posées sur un objet, mais vérifiées automatiquement avant l’appel de la méthode.`,
    },
    vocabulary: [
      { term: 'DTO', definition: `Classe qui décrit la forme des données reçues. Ex : CreateUserDto avec un email, un nom et un mot de passe.` },
      { term: 'class-validator', definition: `Bibliothèque qui fournit les règles de validation sous forme de décorateurs (@IsEmail, @MinLength...).` },
      { term: 'Décorateur de règle', definition: `Écrit juste au-dessus d’un champ. @IsEmail() vérifie que la valeur ressemble à une adresse email.` },
      { term: 'ValidationPipe', definition: `Pipe intégré qui applique les règles du DTO aux données entrantes. Un pipe est un code qui s’exécute avant la route.` },
      { term: '400 Bad Request', definition: `Réponse envoyée quand les données du client ne respectent pas les règles.` },
      { term: 'Classe vs interface', definition: `Une interface disparaît à la compilation, une classe reste. Il faut donc une classe pour que la validation fonctionne.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un produit à valider) :`,
      code: `import { IsNumber, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @IsString()
  name: string;

  @IsNumber()
  @Min(0)
  price: number;
}

// Dans le controller :
// @Post()
// create(@Body(new ValidationPipe()) body: CreateProductDto) { ... }`,
    },
    mission: {
      summary: `Crée la route POST /users qui valide le corps de la requête avec CreateUserDto.`,
      steps: [
        `Ouvre create-user.dto.ts. Au-dessus de email, écris @IsEmail() (les imports sont déjà en haut du fichier).`,
        `Au-dessus de name, écris @IsString() puis @MinLength(2) (chaque décorateur sur sa propre ligne).`,
        `Au-dessus de password, écris @IsString() puis @MinLength(6).`,
        `Ouvre users.controller.ts. Au-dessus de create(), écris @Post() : cela crée la route POST /users.`,
        `Remplace le paramètre body par @Body(new ValidationPipe()) body: CreateUserDto.`,
        `Lance « Exécuter & Vérifier » : le test envoie une requête valide (201) et deux requêtes invalides (400).`,
      ],
    },
    hints: [
      `Dans create-user.dto.ts : @IsEmail() s’écrit juste au-dessus de la ligne email: string;`,
      `Dans users.controller.ts : @Post() puis create(@Body(new ValidationPipe()) body: CreateUserDto)`,
    ],
    starterFiles: [
      {
        path: 'create-user.dto.ts',
        content: `import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  // TODO : ajoute @IsEmail() au-dessus de email
  email: string;

  // TODO : ajoute @IsString() et @MinLength(2) au-dessus de name
  name: string;

  // TODO : ajoute @IsString() et @MinLength(6) au-dessus de password
  password: string;
}
`,
      },
      {
        path: 'users.controller.ts',
        content: `import { Body, Controller, ValidationPipe } from '@nestjs/common';
import { CreateUserDto } from './create-user.dto.js';

@Controller('users')
export class UsersController {
  // TODO : ajoute @Post() au-dessus de create()
  // TODO : remplace le paramètre par @Body(new ValidationPipe()) body: CreateUserDto
  create(body: CreateUserDto) {
    return { created: true, email: body.email, name: body.name };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';

@Module({
  controllers: [UsersController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'create-user.dto.ts',
        content: `import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(6)
  password: string;
}
`,
      },
      {
        path: 'users.controller.ts',
        content: `import { Body, Controller, Post, ValidationPipe } from '@nestjs/common';
import { CreateUserDto } from './create-user.dto.js';

@Controller('users')
export class UsersController {
  @Post()
  create(@Body(new ValidationPipe()) body: CreateUserDto) {
    return { created: true, email: body.email, name: body.name };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';

@Module({
  controllers: [UsersController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const valid = await requestJson(`${baseUrl}/users`, 'POST', {
        email: 'alex@test.fr',
        name: 'Alex',
        password: 'secret123',
      });
      const badEmail = await requestJson(`${baseUrl}/users`, 'POST', {
        email: 'pas-un-email',
        name: 'Alex',
        password: 'secret123',
      });
      const shortPassword = await requestJson(`${baseUrl}/users`, 'POST', {
        email: 'alex@test.fr',
        name: 'Alex',
        password: 'abc',
      });
      return [
        {
          label: 'Données valides : POST /users renvoie 201',
          passed: valid.status === 201,
          detail: valid.status === 201 ? 'OK (201).' : `Attendu 201, reçu ${valid.status}. ${valid.text}`,
        },
        {
          label: 'Email invalide : renvoie 400',
          passed: badEmail.status === 400,
          detail: badEmail.status === 400 ? 'OK (400).' : `Attendu 400, reçu ${badEmail.status}.`,
        },
        {
          label: 'Mot de passe trop court : renvoie 400',
          passed: shortPassword.status === 400,
          detail: shortPassword.status === 400 ? 'OK (400).' : `Attendu 400, reçu ${shortPassword.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 18. MISE À JOUR PARTIELLE & WHITELIST
  // =========================================================================
  {
    id: 'ex-18-partial-whitelist',
    number: 18,
    chapter: CH5,
    title: 'Mise à jour partielle (PartialType & whitelist)',
    subtitle: 'Accepter seulement certains champs lors d’un PATCH',
    duration: '7 min',
    concept: {
      intro: `Pour une modification (PATCH), le client n’envoie que les champs à changer. PartialType(CreateUserDto) crée un DTO identique dont tous les champs sont optionnels, sans réécrire les règles. L’option whitelist du ValidationPipe permet ensuite de refuser les champs qui ne sont pas dans le DTO : un client ne pourra pas envoyer role: 'admin' en douce.`,
      keyPoints: [
        `PartialType(CreateUserDto) reprend les règles de CreateUserDto et rend chaque champ optionnel.`,
        `whitelist: true supprime les champs inconnus du corps de la requête.`,
        `forbidNonWhitelisted: true renvoie une erreur 400 au lieu de supprimer silencieusement ces champs.`,
      ],
    },
    vocabulary: [
      { term: 'PATCH', definition: `Méthode HTTP qui modifie seulement une partie d’une ressource. PUT remplace tout.` },
      { term: 'PartialType', definition: `Fonction qui crée un nouveau DTO à partir d’un autre, avec tous les champs optionnels.` },
      { term: 'Héritage (extends)', definition: `class B extends A : B reprend tout ce qui est dans A et peut ajouter des champs.` },
      { term: 'whitelist', definition: `Liste blanche : seuls les champs déclarés dans le DTO sont gardés.` },
      { term: 'Champ inconnu', definition: `Champ envoyé par le client mais absent du DTO (ex : role). Il peut être un piège de sécurité.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un DTO de produit modifiable) :`,
      code: `import { PartialType } from '@nestjs/swagger';
import { CreateProductDto } from './create-product.dto.js';

export class UpdateProductDto extends PartialType(CreateProductDto) {}

// Dans le controller :
// @Patch(':id')
// update(@Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })) body: UpdateProductDto) { ... }`,
    },
    mission: {
      summary: `Crée PATCH /users/:id qui accepte seulement les champs de CreateUserDto, et refuse les champs inconnus.`,
      steps: [
        `Ouvre update-user.dto.ts. Remplace la classe vide par : export class UpdateUserDto extends PartialType(CreateUserDto) {}`,
        `Ouvre users.controller.ts. Au-dessus de update(), écris @Patch(':id') (Patch est déjà importé).`,
        `Remplace le paramètre body par @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })) body: UpdateUserDto.`,
        `Lance « Exécuter & Vérifier » : le test vérifie une modification valide (200), un champ inconnu (400) et un email invalide (400).`,
      ],
    },
    hints: [
      `export class UpdateUserDto extends PartialType(CreateUserDto) {}`,
      `Options du pipe : new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`,
    ],
    starterFiles: [
      {
        path: 'create-user.dto.ts',
        content: `import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(6)
  password: string;
}
`,
      },
      {
        path: 'update-user.dto.ts',
        content: `import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto.js';

// TODO : remplace la classe vide par : export class UpdateUserDto extends PartialType(CreateUserDto) {}
export class UpdateUserDto {}
`,
      },
      {
        path: 'users.controller.ts',
        content: `import { Body, Controller, Param, ParseIntPipe, Patch, ValidationPipe } from '@nestjs/common';
import { UpdateUserDto } from './update-user.dto.js';

@Controller('users')
export class UsersController {
  // TODO : ajoute @Patch(':id') au-dessus de update()
  // TODO : remplace le paramètre body par @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })) body: UpdateUserDto
  update(@Param('id', ParseIntPipe) id: number, body: UpdateUserDto) {
    return { id, updated: body };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';

@Module({
  controllers: [UsersController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'create-user.dto.ts',
        content: `import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(6)
  password: string;
}
`,
      },
      {
        path: 'update-user.dto.ts',
        content: `import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto.js';

export class UpdateUserDto extends PartialType(CreateUserDto) {}
`,
      },
      {
        path: 'users.controller.ts',
        content: `import { Body, Controller, Param, ParseIntPipe, Patch, ValidationPipe } from '@nestjs/common';
import { UpdateUserDto } from './update-user.dto.js';

@Controller('users')
export class UsersController {
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })) body: UpdateUserDto,
  ) {
    return { id, updated: body };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';

@Module({
  controllers: [UsersController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const valid = await requestJson(`${baseUrl}/users/1`, 'PATCH', { name: 'Nouveau nom' });
      const unknownField = await requestJson(`${baseUrl}/users/1`, 'PATCH', { role: 'admin' });
      const badEmail = await requestJson(`${baseUrl}/users/1`, 'PATCH', { email: 'pas-un-email' });
      const updated = asRecord(asRecord(valid.json)?.['updated']);
      return [
        {
          label: 'PATCH /users/1 avec { name } renvoie 200',
          passed: valid.status === 200 && updated?.['name'] === 'Nouveau nom',
          detail: valid.status === 200 ? `Reçu : ${valid.text}` : `Attendu 200, reçu ${valid.status}.`,
        },
        {
          label: 'Champ inconnu (role) : renvoie 400',
          passed: unknownField.status === 400,
          detail: unknownField.status === 400 ? 'OK (400).' : `Attendu 400, reçu ${unknownField.status}.`,
        },
        {
          label: 'Email invalide : renvoie 400',
          passed: badEmail.status === 400,
          detail: badEmail.status === 400 ? 'OK (400).' : `Attendu 400, reçu ${badEmail.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 19. EXCEPTION FILTER
  // =========================================================================
  {
    id: 'ex-19-exception-filter',
    number: 19,
    chapter: CH5,
    title: 'Personnaliser les erreurs (Exception Filter)',
    subtitle: 'Renvoyer toutes les erreurs HTTP dans un format commun',
    duration: '8 min',
    concept: {
      intro: `Quand une route lève une exception (NotFoundException...), NestJS renvoie une réponse d’erreur par défaut. Un Exception Filter intercepte ces exceptions et choisit le format de la réponse. Tu le crées avec @Catch(), tu l’appliques avec @UseFilters().`,
      keyPoints: [
        `@Catch(HttpException) indique quelles exceptions le filtre gère.`,
        `catch(exception, host) reçoit l’exception et host, qui donne accès à la réponse et à la requête.`,
        `response.status(...).json(...) envoie la réponse à la place de NestJS.`,
      ],
      symfonyParallel: `Comme un ExceptionListener ou un kernel.exception en Symfony, qui transforme les erreurs en réponse JSON.`,
    },
    vocabulary: [
      { term: 'Exception Filter', definition: `Classe qui attrape les erreurs envoyées par les routes et décide de la réponse à renvoyer.` },
      { term: '@Catch(HttpException)', definition: `Décorateur qui dit au filtre quel type d’erreur il doit attraper.` },
      { term: 'ArgumentsHost (host)', definition: `Objet qui donne accès à la requête et à la réponse HTTP en cours.` },
      { term: 'switchToHttp()', definition: `Méthode qui permet de passer de host au contexte HTTP : host.switchToHttp().getResponse().` },
      { term: 'getStatus()', definition: `Méthode de l’exception qui renvoie son code HTTP (404, 400...).` },
      { term: 'timestamp', definition: `Date et heure de l’erreur. new Date().toISOString() la donne au format standard.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un filtre qui ajoute la date) :`,
      code: `import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import type { Response } from 'express';

@Catch(HttpException)
export class DateErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    response.status(exception.getStatus()).json({
      message: exception.message,
      date: new Date().toISOString(),
    });
  }
}

// Dans le controller : @UseFilters(DateErrorFilter)`,
    },
    mission: {
      summary: `Fais en sorte que les erreurs de la route /filters renvoient { statusCode, message, path, timestamp }.`,
      steps: [
        `Ouvre http-error.filter.ts. Au-dessus de la classe, écris @Catch(HttpException).`,
        `Dans catch(), remplace le corps provisoire par : const ctx = host.switchToHttp(); puis récupère response et request avec ctx.getResponse<Response>() et ctx.getRequest<Request>().`,
        `Calcule const status = exception.getStatus();`,
        `Envoie la réponse : response.status(status).json({ statusCode: status, message: exception.message, path: request.url, timestamp: new Date().toISOString() }).`,
        `Ouvre filters.controller.ts. Au-dessus de la classe, ajoute @UseFilters(HttpErrorFilter).`,
        `Lance « Exécuter & Vérifier » : le test appelle /filters/1 (200) puis /filters/999 (404 au bon format).`,
      ],
    },
    hints: [
      `@Catch(HttpException) se place juste au-dessus de export class HttpErrorFilter ...`,
      `response.status(status).json({ statusCode: status, message: exception.message, path: request.url, timestamp: new Date().toISOString() });`,
    ],
    starterFiles: [
      {
        path: 'http-error.filter.ts',
        content: `import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';

// TODO : ajoute @Catch(HttpException) au-dessus de la classe
export class HttpErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    // TODO : remplace ce corps par la vraie réponse : statut, statusCode, message, path, timestamp
    response.status(500).json({ message: 'A faire' });
  }
}
`,
      },
      {
        path: 'filters.controller.ts',
        content: `import { Controller, Get, NotFoundException, Param, UseFilters } from '@nestjs/common';
import { HttpErrorFilter } from './http-error.filter.js';

// TODO : ajoute @UseFilters(HttpErrorFilter) au-dessus de la classe
@Controller('filters')
export class FiltersController {
  @Get(':id')
  findOne(@Param('id') id: string) {
    if (id !== '1') {
      throw new NotFoundException('Ressource introuvable');
    }
    return { id };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { FiltersController } from './filters.controller.js';

@Module({
  controllers: [FiltersController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'http-error.filter.ts',
        content: `import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    response.status(status).json({
      statusCode: status,
      message: exception.message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
`,
      },
      {
        path: 'filters.controller.ts',
        content: `import { Controller, Get, NotFoundException, Param, UseFilters } from '@nestjs/common';
import { HttpErrorFilter } from './http-error.filter.js';

@UseFilters(HttpErrorFilter)
@Controller('filters')
export class FiltersController {
  @Get(':id')
  findOne(@Param('id') id: string) {
    if (id !== '1') {
      throw new NotFoundException('Ressource introuvable');
    }
    return { id };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { FiltersController } from './filters.controller.js';

@Module({
  controllers: [FiltersController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const okItem = await safeFetch(`${baseUrl}/filters/1`);
      const missing = await safeFetch(`${baseUrl}/filters/999`);
      const body = asRecord(missing.json);
      return [
        {
          label: 'GET /filters/1 renvoie 200',
          passed: okItem.status === 200,
          detail: `Statut ${okItem.status}.`,
        },
        {
          label: 'GET /filters/999 renvoie 404',
          passed: missing.status === 404,
          detail: `Attendu 404, reçu ${missing.status}.`,
        },
        {
          label: 'Le corps contient statusCode, message, path et timestamp',
          passed:
            body?.['statusCode'] === 404 &&
            body?.['message'] === 'Ressource introuvable' &&
            body?.['path'] === '/filters/999' &&
            typeof body?.['timestamp'] === 'string',
          detail: `Reçu : ${missing.text || '(vide)'}`,
        },
      ];
    },
  },

  // =========================================================================
  // 20. MIDDLEWARE
  // =========================================================================
  {
    id: 'ex-20-middleware',
    number: 20,
    chapter: CH6,
    title: 'Middleware qui compte les requêtes',
    subtitle: 'Exécuter du code avant chaque requête avec un Middleware',
    duration: '8 min',
    concept: {
      intro: `Un Middleware s’exécute avant la route, avec la requête, la réponse et une fonction next(). C’est l’endroit idéal pour des logs, des en-têtes ou des compteurs. Il doit appeler next() pour laisser la requête continuer, sinon elle reste bloquée.`,
      keyPoints: [
        `Un middleware implémente NestMiddleware et sa méthode use(req, res, next).`,
        `next() passe la main à la suite (la route) ; sans lui, la requête ne se termine jamais.`,
        `On l’active dans le module avec configure(consumer) : consumer.apply(X).forRoutes('ping').`,
      ],
      symfonyParallel: `Comme un EventSubscriber qui écoute kernel.request en Symfony.`,
    },
    vocabulary: [
      { term: 'Middleware', definition: `Code qui s’exécute entre la réception de la requête et la route.` },
      { term: 'next()', definition: `Fonction qui dit « continue ». Si on ne l’appelle pas, la requête reste en attente.` },
      { term: 'NestModule / configure()', definition: `Un module qui implémente NestModule peut déclarer ses middlewares dans configure().` },
      { term: 'MiddlewareConsumer', definition: `Objet passé à configure() : il sert à choisir sur quelles routes appliquer le middleware.` },
      { term: 'res.locals', definition: `Petit espace de stockage attaché à la réponse. On y met une valeur pour la lire plus tard dans la route.` },
      { term: '@Res({ passthrough: true })', definition: `Donne accès à la réponse sans que NestJS arrête de la gérer. Indispensable pour lire res.locals.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (un middleware qui note l’heure d’arrivée) :`,
      code: `import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class TimeMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    res.locals['arrivedAt'] = Date.now();
    next();
  }
}

// Dans le module :
// configure(consumer: MiddlewareConsumer) {
//   consumer.apply(TimeMiddleware).forRoutes('hello');
// }`,
    },
    mission: {
      summary: `Crée un middleware qui incrémente un compteur à chaque requête sur GET /ping, et renvoie ce numéro.`,
      steps: [
        `Ouvre request-counter.middleware.ts. Dans use(), augmente counter de 1 avec counter++.`,
        `Stocke la valeur : res.locals['requestNumber'] = counter;`,
        `Garde l’appel next() déjà présent en bas de use() : il laisse la requête continuer.`,
        `Ouvre sandbox.module.ts. Dans configure(), écris consumer.apply(RequestCounterMiddleware).forRoutes('ping');`,
        `Lance « Exécuter & Vérifier » : le test appelle /ping deux fois et vérifie que le numéro augmente de 1.`,
      ],
    },
    hints: [
      `counter++; res.locals['requestNumber'] = counter;`,
      `configure(consumer: MiddlewareConsumer) { consumer.apply(RequestCounterMiddleware).forRoutes('ping'); }`,
    ],
    starterFiles: [
      {
        path: 'request-counter.middleware.ts',
        content: `import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

let counter = 0;

@Injectable()
export class RequestCounterMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // TODO : augmente counter de 1, puis stocke-le dans res.locals['requestNumber']
    next();
  }
}
`,
      },
      {
        path: 'ping.controller.ts',
        content: `import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';

@Controller('ping')
export class PingController {
  @Get()
  ping(@Res({ passthrough: true }) res: Response) {
    return { pong: true, requestNumber: res.locals['requestNumber'] };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { PingController } from './ping.controller.js';
import { RequestCounterMiddleware } from './request-counter.middleware.js';

@Module({
  controllers: [PingController],
})
export class SandboxModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // TODO : consumer.apply(RequestCounterMiddleware).forRoutes('ping');
  }
}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'request-counter.middleware.ts',
        content: `import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

let counter = 0;

@Injectable()
export class RequestCounterMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    counter++;
    res.locals['requestNumber'] = counter;
    next();
  }
}
`,
      },
      {
        path: 'ping.controller.ts',
        content: `import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';

@Controller('ping')
export class PingController {
  @Get()
  ping(@Res({ passthrough: true }) res: Response) {
    return { pong: true, requestNumber: res.locals['requestNumber'] };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { PingController } from './ping.controller.js';
import { RequestCounterMiddleware } from './request-counter.middleware.js';

@Module({
  controllers: [PingController],
})
export class SandboxModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestCounterMiddleware).forRoutes('ping');
  }
}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const first = await safeFetch(`${baseUrl}/ping`);
      const second = await safeFetch(`${baseUrl}/ping`);
      const n1 = asRecord(first.json)?.['requestNumber'];
      const n2 = asRecord(second.json)?.['requestNumber'];
      return [
        {
          label: 'GET /ping renvoie un requestNumber (nombre)',
          passed: first.status === 200 && typeof n1 === 'number',
          detail: `Reçu : ${first.text || '(vide)'}`,
        },
        {
          label: 'Le deuxième appel augmente le compteur de 1',
          passed: typeof n1 === 'number' && n2 === n1 + 1,
          detail: `Premier : ${String(n1)}, deuxième : ${String(n2)}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 21. CONFIGURATION
  // =========================================================================
  {
    id: 'ex-21-config',
    number: 21,
    chapter: CH6,
    title: 'Configuration avec @nestjs/config',
    subtitle: 'Lire une variable d’environnement avec une valeur par défaut',
    duration: '6 min',
    concept: {
      intro: `Les réglages qui changent selon l’environnement (nom de l’app, clé secrète, port) ne doivent pas être écrits en dur dans le code. @nestjs/config lit le fichier .env et les variables d’environnement. ConfigService permet ensuite de les lire, avec une valeur par défaut si la variable n’existe pas.`,
      keyPoints: [
        `ConfigModule.forRoot({ isGlobal: true }) charge les variables au démarrage et les rend disponibles partout.`,
        `config.get<string>('APP_NAME', 'Cours NestJS') lit APP_NAME, ou renvoie la valeur par défaut.`,
        `Les secrets vont dans .env, qui n’est jamais envoyé sur git.`,
      ],
      symfonyParallel: `Comme les paramètres %env(APP_NAME)% et le fichier .env de Symfony, lus avec un service.`,
    },
    vocabulary: [
      { term: 'Variable d’environnement', definition: `Valeur définie hors du code (ex : APP_NAME=Mon app), lue au démarrage du programme.` },
      { term: '.env', definition: `Fichier qui liste des variables sous la forme CLE=valeur. Il ne doit pas être publié sur git.` },
      { term: 'process.env', definition: `Objet JavaScript qui contient toutes les variables d’environnement.` },
      { term: 'ConfigService', definition: `Service fourni par @nestjs/config pour lire les variables de façon propre.` },
      { term: 'Valeur par défaut', definition: `Valeur utilisée si la variable n’est pas définie : config.get('X', 'valeur').` },
      { term: 'isGlobal', definition: `Option qui rend ConfigService disponible dans tous les modules sans réimporter ConfigModule.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (le port de l’API) :`,
      code: `import { ConfigModule, ConfigService } from '@nestjs/config';

// Dans le module :
// imports: [ConfigModule.forRoot({ isGlobal: true })]

// Dans un service ou un controller :
// constructor(private readonly config: ConfigService) {}
// const port = this.config.get<string>('API_PORT', '4000');`,
    },
    mission: {
      summary: `Crée GET /config/app qui renvoie { appName }, lu depuis la variable APP_NAME (avec la valeur par défaut « Cours NestJS »).`,
      steps: [
        `Ouvre sandbox.module.ts. Ajoute l’import import { ConfigModule } from '@nestjs/config'; en haut du fichier, puis dans @Module ajoute imports: [ConfigModule.forRoot({ isGlobal: true })].`,
        `Ouvre config.controller.ts. Ajoute l’import import { ConfigService } from '@nestjs/config'; puis le constructeur : constructor(private readonly config: ConfigService) {}`,
        `Dans getApp(), remplace la valeur provisoire par { appName: this.config.get<string>('APP_NAME', 'Cours NestJS') }.`,
        `Ne définis pas APP_NAME dans le fichier .env : le test vérifie la valeur par défaut.`,
        `Lance « Exécuter & Vérifier » : le test appelle GET /config/app.`,
      ],
    },
    hints: [
      `imports: [ConfigModule.forRoot({ isGlobal: true })],`,
      `return { appName: this.config.get<string>('APP_NAME', 'Cours NestJS') };`,
    ],
    starterFiles: [
      {
        path: 'config.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';

// TODO : importe ConfigService depuis '@nestjs/config' et ajoute-le au constructeur :
// constructor(private readonly config: ConfigService) {}

@Controller('config')
export class ConfigController {
  @Get('app')
  getApp() {
    // TODO : renvoie { appName: this.config.get<string>('APP_NAME', 'Cours NestJS') }
    return { appName: '' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { ConfigController } from './config.controller.js';

// TODO : importe ConfigModule depuis '@nestjs/config' et ajoute imports: [ConfigModule.forRoot({ isGlobal: true })]
@Module({
  controllers: [ConfigController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'config.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Controller('config')
export class ConfigController {
  constructor(private readonly config: ConfigService) {}

  @Get('app')
  getApp() {
    return { appName: this.config.get<string>('APP_NAME', 'Cours NestJS') };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ConfigController } from './config.controller.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [ConfigController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const res = await safeFetch(`${baseUrl}/config/app`);
      const appName = asRecord(res.json)?.['appName'];
      return [
        {
          label: 'GET /config/app renvoie 200',
          passed: res.status === 200,
          detail: `Statut ${res.status}.`,
        },
        {
          label: 'appName vaut « Cours NestJS » (valeur par défaut)',
          passed: appName === 'Cours NestJS',
          detail: `Reçu : ${res.text || '(vide)'}`,
        },
      ];
    },
  },

  // =========================================================================
  // 22. TESTS UNITAIRES
  // =========================================================================
  {
    id: 'ex-22-unit-test',
    number: 22,
    chapter: CH6,
    title: 'Tests unitaires avec Vitest',
    subtitle: 'Vérifier un service seul avec expect()',
    duration: '8 min',
    concept: {
      intro: `Un test unitaire vérifie une petite partie du code (ici un service) isolément, sans lancer le serveur. Les fichiers de test finissent par .spec.ts. Vitest les exécute : describe regroupe les tests, it décrit un cas, expect(...).toBe(...) vérifie le résultat. Le bouton « Exécuter & Vérifier » lance les tests du dossier src/sandbox.`,
      keyPoints: [
        `describe('Nom', () => { ... }) regroupe les tests d’un même sujet.`,
        `it('ce que le code doit faire', () => { ... }) décrit un cas précis.`,
        `expect(valeur).toBe(attendu) échoue si la valeur n’est pas celle attendue.`,
      ],
      symfonyParallel: `Comme PHPUnit : une classe de test avec des assertions (assertEquals devient expect(...).toBe(...)).`,
    },
    vocabulary: [
      { term: 'Test unitaire', definition: `Test d’une seule unité de code (une fonction, un service), sans dépendre du reste de l’application.` },
      { term: 'Vitest', definition: `Outil qui lance les tests. Il exécute tous les fichiers *.spec.ts.` },
      { term: 'describe / it', definition: `describe regroupe, it (ou test) contient un cas de test.` },
      { term: 'expect', definition: `Fonction qui compare une valeur à ce qu’on attend : expect(2 + 2).toBe(4).` },
      { term: 'Assertion', definition: `Vérification faite par expect. Si elle est fausse, le test échoue.` },
      { term: 'Mock', definition: `Faux objet qui remplace une vraie dépendance (base de données, API) pendant un test.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (une fonction de remise) :`,
      code: `import { describe, it, expect } from 'vitest';
import { DiscountService } from './discount.service.js';

describe('DiscountService', () => {
  const service = new DiscountService();

  it('applique 10 % de remise', () => {
    expect(service.apply(100, 10)).toBe(90);
  });
});`,
    },
    mission: {
      summary: `Implémente add() et multiply() dans CalculatorService, puis écris un second test dans le fichier de test.`,
      steps: [
        `Ouvre calculator.service.ts. Dans add(a, b), remplace return 0; par return a + b;`,
        `Dans multiply(a, b), remplace return 0; par return a * b;`,
        `Ouvre calculator.service.spec.ts. Remplace la ligne TODO par un test : it('multiplie deux nombres', () => { expect(calc.multiply(4, 5)).toBe(20); });`,
        `Lance « Exécuter & Vérifier » : Vitest doit exécuter les tests et au moins 2 doivent réussir.`,
      ],
    },
    hints: [
      `return a + b;   (dans add)`,
      `it('multiplie deux nombres', () => { expect(calc.multiply(4, 5)).toBe(20); });`,
    ],
    starterFiles: [
      {
        path: 'calculator.service.ts',
        content: `import { Injectable } from '@nestjs/common';

@Injectable()
export class CalculatorService {
  // TODO : renvoie a + b
  add(a: number, b: number): number {
    return 0;
  }

  // TODO : renvoie a * b
  multiply(a: number, b: number): number {
    return 0;
  }
}
`,
      },
      {
        path: 'calculator.service.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { CalculatorService } from './calculator.service.js';

describe('CalculatorService', () => {
  const calc = new CalculatorService();

  it('additionne deux nombres', () => {
    expect(calc.add(2, 3)).toBe(5);
  });

  // TODO : ajoute un test 'multiplie deux nombres' qui vérifie que calc.multiply(4, 5) vaut 20
});
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';

@Module({})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'calculator.service.ts',
        content: `import { Injectable } from '@nestjs/common';

@Injectable()
export class CalculatorService {
  add(a: number, b: number): number {
    return a + b;
  }

  multiply(a: number, b: number): number {
    return a * b;
  }
}
`,
      },
      {
        path: 'calculator.service.spec.ts',
        content: `import { describe, it, expect } from 'vitest';
import { CalculatorService } from './calculator.service.js';

describe('CalculatorService', () => {
  const calc = new CalculatorService();

  it('additionne deux nombres', () => {
    expect(calc.add(2, 3)).toBe(5);
  });

  it('multiplie deux nombres', () => {
    expect(calc.multiply(4, 5)).toBe(20);
  });
});
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';

@Module({})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async () => {
      const res = await requestJson('http://localhost:3001/test', 'POST');
      const output = String(asRecord(res.json)?.['output'] ?? res.text ?? '');
      const passed = countPassedTests(output);
      return [
        {
          label: 'npx vitest run réussit (aucun test en échec)',
          passed: asRecord(res.json)?.['ok'] === true,
          detail: asRecord(res.json)?.['ok'] === true ? 'OK.' : 'Des tests échouent. Regarde la console ci-dessous.',
        },
        {
          label: 'Au moins 2 tests réussissent',
          passed: passed >= 2,
          detail: `Tests réussis : ${passed}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 23. TEST E2E AVEC SUPERTEST
  // =========================================================================
  {
    id: 'ex-23-e2e-test',
    number: 23,
    chapter: CH6,
    title: 'Test e2e avec Supertest',
    subtitle: 'Démarrer une vraie application Nest dans un test et appeler une route',
    duration: '8 min',
    concept: {
      intro: `Un test e2e (end-to-end) démarre une vraie application NestJS pour le test, puis envoie de vraies requêtes HTTP avec Supertest. Il vérifie que la route, le statut et le corps de la réponse fonctionnent ensemble. Il est plus lent qu’un test unitaire, mais il ressemble à ce que fait un vrai client.`,
      keyPoints: [
        `Test.createTestingModule({ controllers: [...] }).compile() crée un module de test.`,
        `moduleRef.createNestApplication() puis app.init() démarrent l’application de test.`,
        `request(app.getHttpServer()).get('/api/hello') envoie la requête ; res.status et res.body contiennent la réponse.`,
      ],
    },
    vocabulary: [
      { term: 'e2e (end-to-end)', definition: `Test de bout en bout : on appelle l’application comme le ferait un client, par HTTP.` },
      { term: 'Supertest', definition: `Bibliothèque qui envoie des requêtes HTTP vers l’application de test : request(app.getHttpServer()).get(...).` },
      { term: 'Test.createTestingModule', definition: `Fabrique un module de test à partir des controllers ou providers voulus.` },
      { term: 'beforeAll / afterAll', definition: `Fonctions de Vitest : beforeAll démarre l’application avant les tests, afterAll l’arrête après.` },
      { term: 'res.body', definition: `Le corps (JSON) de la réponse, déjà transformé en objet JavaScript.` },
    ],
    syntaxExample: {
      title: `Exemple avec d’autres noms (une route GET /api/status) :`,
      code: `it('renvoie le statut', async () => {
  const res = await request(app.getHttpServer()).get('/api/status');
  expect(res.status).toBe(200);
  expect(res.body.ok).toBe(true);
});`,
    },
    mission: {
      summary: `Écris le test e2e qui appelle GET /api/hello et vérifie le statut 200 et le message « Bonjour ».`,
      steps: [
        `Ouvre hello.e2e.spec.ts. Dans le test « renvoie un message », supprime la ligne expect(true).toBe(false); (elle fait échouer le test volontairement).`,
        `Ajoute : const res = await request(app.getHttpServer()).get('/api/hello');`,
        `Ajoute : expect(res.status).toBe(200); puis expect(res.body.message).toBe('Bonjour');`,
        `Lance « Exécuter & Vérifier » : Vitest doit exécuter le fichier hello.e2e.spec.ts et le test doit réussir.`,
      ],
    },
    hints: [
      `const res = await request(app.getHttpServer()).get('/api/hello');`,
      `expect(res.status).toBe(200); expect(res.body.message).toBe('Bonjour');`,
    ],
    starterFiles: [
      {
        path: 'hello-api.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';

@Controller('api')
export class HelloApiController {
  @Get('hello')
  hello() {
    return { message: 'Bonjour' };
  }
}
`,
      },
      {
        path: 'hello.e2e.spec.ts',
        content: `import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { HelloApiController } from './hello-api.controller.js';

describe('GET /api/hello (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HelloApiController],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('renvoie un message', async () => {
    // TODO : appelle GET /api/hello avec request(app.getHttpServer()) et vérifie le statut et le message
    expect(true).toBe(false);
  });
});
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';

@Module({})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'hello-api.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';

@Controller('api')
export class HelloApiController {
  @Get('hello')
  hello() {
    return { message: 'Bonjour' };
  }
}
`,
      },
      {
        path: 'hello.e2e.spec.ts',
        content: `import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { HelloApiController } from './hello-api.controller.js';

describe('GET /api/hello (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HelloApiController],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('renvoie un message', async () => {
    const res = await request(app.getHttpServer()).get('/api/hello');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Bonjour');
  });
});
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';

@Module({})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async () => {
      const res = await requestJson('http://localhost:3001/test', 'POST');
      const output = String(asRecord(res.json)?.['output'] ?? res.text ?? '');
      const passed = countPassedTests(output);
      return [
        {
          label: 'Le fichier hello.e2e.spec.ts est exécuté',
          passed: output.includes('hello.e2e.spec.ts'),
          detail: output.includes('hello.e2e.spec.ts') ? 'OK.' : 'Fichier non trouvé dans la sortie de Vitest.',
        },
        {
          label: 'Le test e2e réussit (statut 200 et message « Bonjour »)',
          passed: asRecord(res.json)?.['ok'] === true && passed >= 1,
          detail: `Tests réussis : ${passed}. Regarde la console ci-dessous si un test échoue.`,
        },
      ];
    },
  },
];
