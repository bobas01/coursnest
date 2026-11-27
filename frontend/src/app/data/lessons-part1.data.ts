import { Lesson } from '../models/lesson.model';
import { asRecord, safeFetch } from './http-helpers';

const CH1 = '1. Bases HTTP';
const CH2 = '2. Architecture NestJS';

export const LESSONS_PART_1: Lesson[] = [
  // =========================================================================
  // 1. PREMIER CONTROLLER & @Get()
  // =========================================================================
  {
    id: 'ex-01-get',
    number: 1,
    chapter: CH1,
    title: 'Premier Controller & @Get()',
    subtitle: 'Répondre en JSON à une requête GET /hello',
    duration: '4 min',
    concept: {
      intro:
        'Un Controller reçoit les requêtes HTTP et renvoie la réponse. Dès que tu retournes un objet JS, Nest le sérialise automatiquement en JSON avec le statut 200.',
      keyPoints: [
        '@Controller(\'hello\') définit le préfixe d’URL /hello.',
        '@Get() écoute les requêtes GET sur ce préfixe.',
        'En NestJS 12 (ESM), les imports relatifs se terminent par .js.',
      ],
      symfonyParallel:
        'Équivalent de #[Route(\'/hello\', methods: [\'GET\'])] qui retourne new JsonResponse([...]).',
    },
    mission: {
      summary: 'Complète HelloController pour que GET /hello renvoie { message: \'Bonjour NestJS\' }.',
      steps: [
        'Dans hello.controller.ts, ajoute le décorateur @Get() sur la méthode sayHello().',
        'Retourne l’objet { message: \'Bonjour NestJS\' }.',
        'Clique sur « Exécuter & Vérifier » (ou Ctrl+S).',
      ],
    },
    hints: [
      'Importe Get depuis @nestjs/common.',
      'La méthode doit retourner exactement : return { message: \'Bonjour NestJS\' };',
    ],
    starterFiles: [
      {
        path: 'hello.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';

@Controller('hello')
export class HelloController {
  // TODO : ajoute @Get() et renvoie { message: 'Bonjour NestJS' }
  sayHello() {
    return {};
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { HelloController } from './hello.controller.js';

@Module({
  controllers: [HelloController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'hello.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';

@Controller('hello')
export class HelloController {
  @Get()
  sayHello() {
    return { message: 'Bonjour NestJS' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { HelloController } from './hello.controller.js';

@Module({
  controllers: [HelloController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const res = await safeFetch(`${baseUrl}/hello`);
      const body = asRecord(res.json);
      return [
        {
          label: 'GET /hello renvoie le statut 200',
          passed: res.status === 200,
          detail: res.status === 200 ? 'OK (200).' : `Attendu 200, reçu ${res.status}.`,
        },
        {
          label: 'Renvoie { "message": "Bonjour NestJS" }',
          passed: body?.['message'] === 'Bonjour NestJS',
          detail: body?.['message'] === 'Bonjour NestJS' ? 'OK.' : `Reçu : ${res.text || '(vide)'}`,
        },
      ];
    },
  },

  // =========================================================================
  // 2. @Param & @Query
  // =========================================================================
  {
    id: 'ex-02-param-query',
    number: 2,
    chapter: CH1,
    title: 'Paramètres d’URL & Query Strings',
    subtitle: 'Lire :name avec @Param et ?lang=en avec @Query',
    duration: '5 min',
    concept: {
      intro:
        'Nest extrait pour toi les morceaux dynamiques de l’URL grâce à deux décorateurs : @Param() pour les segments (:name) et @Query() pour les paramètres après le "?".',
      keyPoints: [
        '@Get(\':name\') sur @Controller(\'greet\') correspond à /greet/:name.',
        '@Param(\'name\') name: string récupère la valeur du segment.',
        '@Query(\'lang\') lang?: string récupère ?lang=... (undefined si absent).',
      ],
      symfonyParallel: 'Comme /greet/{name} + $request->query->get(\'lang\') en Symfony.',
    },
    mission: {
      summary: 'Fais en sorte que GET /greet/:name salue en français par défaut, ou en anglais si ?lang=en.',
      steps: [
        'Décore greet() avec @Get(\':name\').',
        'Récupère @Param(\'name\') name: string et @Query(\'lang\') lang?: string.',
        'Renvoie { greeting: `Hello ${name}` } si lang === \'en\', sinon { greeting: `Bonjour ${name}` }.',
      ],
    },
    hints: [
      'Signature : greet(@Param(\'name\') name: string, @Query(\'lang\') lang?: string)',
      'const greeting = lang === \'en\' ? `Hello ${name}` : `Bonjour ${name}`; return { greeting };',
    ],
    starterFiles: [
      {
        path: 'greet.controller.ts',
        content: `import { Controller, Get, Param, Query } from '@nestjs/common';

@Controller('greet')
export class GreetController {
  // TODO : @Get(':name') + @Param('name') + @Query('lang')
  greet() {
    return { greeting: '' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { GreetController } from './greet.controller.js';

@Module({
  controllers: [GreetController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'greet.controller.ts',
        content: `import { Controller, Get, Param, Query } from '@nestjs/common';

@Controller('greet')
export class GreetController {
  @Get(':name')
  greet(@Param('name') name: string, @Query('lang') lang?: string) {
    const greeting = lang === 'en' ? \`Hello \${name}\` : \`Bonjour \${name}\`;
    return { greeting };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { GreetController } from './greet.controller.js';

@Module({
  controllers: [GreetController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const fr = await safeFetch(`${baseUrl}/greet/Alex`);
      const en = await safeFetch(`${baseUrl}/greet/Alex?lang=en`);
      return [
        {
          label: 'GET /greet/Alex -> { "greeting": "Bonjour Alex" }',
          passed: fr.status === 200 && asRecord(fr.json)?.['greeting'] === 'Bonjour Alex',
          detail: fr.status === 200 ? `Reçu : ${fr.text}` : `Statut ${fr.status}.`,
        },
        {
          label: 'GET /greet/Alex?lang=en -> { "greeting": "Hello Alex" }',
          passed: en.status === 200 && asRecord(en.json)?.['greeting'] === 'Hello Alex',
          detail: en.status === 200 ? `Reçu : ${en.text}` : `Statut ${en.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 3. @Post & @Body
  // =========================================================================
  {
    id: 'ex-03-post-body',
    number: 3,
    chapter: CH1,
    title: 'Recevoir du JSON (@Post & @Body)',
    subtitle: 'Lire le corps d’une requête POST et profiter du statut 201',
    duration: '5 min',
    concept: {
      intro:
        'Pour recevoir des données envoyées par un client, utilise @Post() et @Body(). Nest parse automatiquement le JSON et renvoie par défaut un statut 201 Created.',
      keyPoints: [
        '@Body() injecte l’objet JSON envoyé dans la requête.',
        'On type le payload avec une interface ou classe DTO (Data Transfer Object).',
        'Inutile de forcer le code 201 : @Post() le fait automatiquement.',
      ],
      symfonyParallel: 'Équivalent de $request->toArray() ou #[MapRequestPayload] en Symfony.',
    },
    mission: {
      summary: 'Crée POST /echo qui reçoit { text: string } et renvoie { received: text, length: text.length }.',
      steps: [
        'Décore echo() avec @Post().',
        'Ajoute le paramètre @Body() body: { text: string }.',
        'Retourne { received: body.text, length: body.text.length }.',
      ],
    },
    hints: [
      'N’oublie pas d’importer Post et Body depuis @nestjs/common.',
      'return { received: body.text, length: body.text.length };',
    ],
    starterFiles: [
      {
        path: 'echo.controller.ts',
        content: `import { Body, Controller, Post } from '@nestjs/common';

interface EchoDto {
  text: string;
}

@Controller('echo')
export class EchoController {
  // TODO : @Post() avec @Body() body: EchoDto
  echo() {
    return {};
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { EchoController } from './echo.controller.js';

@Module({
  controllers: [EchoController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'echo.controller.ts',
        content: `import { Body, Controller, Post } from '@nestjs/common';

interface EchoDto {
  text: string;
}

@Controller('echo')
export class EchoController {
  @Post()
  echo(@Body() body: EchoDto) {
    return {
      received: body.text,
      length: body.text.length,
    };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { EchoController } from './echo.controller.js';

@Module({
  controllers: [EchoController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const res = await safeFetch(`${baseUrl}/echo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'NestJS' }),
      });
      const body = asRecord(res.json);
      return [
        {
          label: 'POST /echo renvoie le statut 201',
          passed: res.status === 201,
          detail: res.status === 201 ? 'OK (201 Created).' : `Attendu 201, reçu ${res.status}.`,
        },
        {
          label: 'Renvoie { "received": "NestJS", "length": 6 }',
          passed: body?.['received'] === 'NestJS' && body?.['length'] === 6,
          detail: `Reçu : ${res.text || '(vide)'}`,
        },
      ];
    },
  },

  // =========================================================================
  // 4. CODES HTTP (@HttpCode) & EXCEPTIONS
  // =========================================================================
  {
    id: 'ex-04-status-exceptions',
    number: 4,
    chapter: CH1,
    title: 'Codes HTTP & Exceptions intégrées',
    subtitle: 'Personnaliser un code avec @HttpCode et lever NotFoundException',
    duration: '6 min',
    concept: {
      intro:
        'Nest fournit @HttpCode(...) pour changer le code HTTP de succès (ex: 204 No Content), et des classes d’exceptions (NotFoundException, BadRequestException, ConflictException...) qui génèrent automatiquement une réponse JSON d’erreur.',
      keyPoints: [
        '@HttpCode(204) sur @Delete() renvoie un 204 sans corps.',
        'throw new NotFoundException(\'...\') renvoie immédiatement une erreur 404 propre.',
        'Tu n’as jamais besoin de manipuler res.status(404).json(...).',
      ],
      symfonyParallel: 'Comme throw $this->createNotFoundException(...) en Symfony.',
    },
    mission: {
      summary: 'Configure DELETE /cache en 204 et renvoie 404 sur GET /items/:id si l’id n’est pas "1".',
      steps: [
        'Ajoute @HttpCode(204) sur clearCache() (@Delete(\'cache\')).',
        'Dans getItem(@Param(\'id\') id: string), si id !== \'1\', lance throw new NotFoundException(\'Introuvable\').',
        'Sinon, renvoie { id: \'1\', name: \'Clé USB\' }.',
      ],
    },
    hints: [
      'Place @HttpCode(204) juste au-dessus ou en dessous de @Delete(\'cache\').',
      'if (id !== \'1\') throw new NotFoundException(\'Introuvable\');',
    ],
    starterFiles: [
      {
        path: 'demo.controller.ts',
        content: `import { Controller, Delete, Get, HttpCode, NotFoundException, Param } from '@nestjs/common';

@Controller()
export class DemoController {
  // TODO : ajoute @HttpCode(204)
  @Delete('cache')
  clearCache() {
    // rien à retourner pour un 204
  }

  @Get('items/:id')
  getItem(@Param('id') id: string) {
    // TODO : si id !== '1', lève NotFoundException
    return { id: '1', name: 'Clé USB' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { DemoController } from './demo.controller.js';

@Module({
  controllers: [DemoController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'demo.controller.ts',
        content: `import { Controller, Delete, Get, HttpCode, NotFoundException, Param } from '@nestjs/common';

@Controller()
export class DemoController {
  @Delete('cache')
  @HttpCode(204)
  clearCache() {}

  @Get('items/:id')
  getItem(@Param('id') id: string) {
    if (id !== '1') {
      throw new NotFoundException('Item introuvable');
    }
    return { id: '1', name: 'Clé USB' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { DemoController } from './demo.controller.js';

@Module({
  controllers: [DemoController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const del = await safeFetch(`${baseUrl}/cache`, { method: 'DELETE' });
      const okItem = await safeFetch(`${baseUrl}/items/1`);
      const missingItem = await safeFetch(`${baseUrl}/items/999`);
      return [
        {
          label: 'DELETE /cache renvoie 204 No Content',
          passed: del.status === 204,
          detail: del.status === 204 ? 'OK (204).' : `Attendu 204, reçu ${del.status}.`,
        },
        {
          label: 'GET /items/1 renvoie 200',
          passed: okItem.status === 200 && asRecord(okItem.json)?.['id'] === '1',
          detail: `Statut ${okItem.status}, reçu : ${okItem.text}`,
        },
        {
          label: 'GET /items/999 renvoie 404 Not Found',
          passed: missingItem.status === 404,
          detail: missingItem.status === 404 ? 'OK (404).' : `Attendu 404, reçu ${missingItem.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 5. SERVICES & INJECTION DE DÉPENDANCES
  // =========================================================================
  {
    id: 'ex-05-services',
    number: 5,
    chapter: CH2,
    title: 'Services & Injection de dépendances',
    subtitle: 'Déplacer la logique dans un @Injectable() et l’injecter',
    duration: '6 min',
    concept: {
      intro:
        'Un Controller ne doit pas contenir la logique métier : il appelle un Service décoré avec @Injectable(). Nest instancie le Service une seule fois (singleton) et l’injecte dans le constructeur du Controller.',
      keyPoints: [
        'Le Service est déclaré dans providers: [QuotesService] du module.',
        'Le Controller le reçoit dans constructor(private readonly quotesService: QuotesService) {}.',
        'Oublier providers: [...] provoque une erreur NestJS au démarrage : essaie de bien le déclarer dans sandbox.module.ts !',
      ],
      symfonyParallel:
        'Comme l’autowiring Symfony dans un Controller, mais déclaré explicitement dans providers du module.',
    },
    mission: {
      summary: 'Injecte QuotesService dans QuotesController et déclare-le dans SandboxModule.',
      steps: [
        'Dans quotes.controller.ts, injecte QuotesService dans le constructeur.',
        'Implémente GET /quotes/count -> { count } et GET /quotes/random -> { quote }.',
        'Dans sandbox.module.ts, ajoute QuotesService dans providers: [...].',
      ],
    },
    hints: [
      'constructor(private readonly quotesService: QuotesService) {}',
      'Dans sandbox.module.ts : providers: [QuotesService]',
    ],
    starterFiles: [
      {
        path: 'quotes.service.ts',
        content: `import { Injectable } from '@nestjs/common';

@Injectable()
export class QuotesService {
  private readonly quotes = [
    'Code propre, esprit tranquille.',
    'Un petit pas vaut mieux qu’un gros refactor.',
    'NestJS, c’est des Lego bien rangés.',
  ];

  getCount(): number {
    return this.quotes.length;
  }

  getRandom(): string {
    return this.quotes[Math.floor(Math.random() * this.quotes.length)];
  }
}
`,
      },
      {
        path: 'quotes.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';
import { QuotesService } from './quotes.service.js';

@Controller('quotes')
export class QuotesController {
  // TODO : injecte QuotesService via le constructor

  @Get('count')
  getCount() {
    // TODO : retourne { count: this.quotesService.getCount() }
    return { count: 0 };
  }

  @Get('random')
  getRandom() {
    // TODO : retourne { quote: this.quotesService.getRandom() }
    return { quote: '' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { QuotesController } from './quotes.controller.js';
import { QuotesService } from './quotes.service.js';

@Module({
  controllers: [QuotesController],
  // TODO : ajoute providers: [QuotesService]
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'quotes.service.ts',
        content: `import { Injectable } from '@nestjs/common';

@Injectable()
export class QuotesService {
  private readonly quotes = [
    'Code propre, esprit tranquille.',
    'Un petit pas vaut mieux qu’un gros refactor.',
    'NestJS, c’est des Lego bien rangés.',
  ];

  getCount(): number {
    return this.quotes.length;
  }

  getRandom(): string {
    return this.quotes[Math.floor(Math.random() * this.quotes.length)];
  }
}
`,
      },
      {
        path: 'quotes.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';
import { QuotesService } from './quotes.service.js';

@Controller('quotes')
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Get('count')
  getCount() {
    return { count: this.quotesService.getCount() };
  }

  @Get('random')
  getRandom() {
    return { quote: this.quotesService.getRandom() };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { QuotesController } from './quotes.controller.js';
import { QuotesService } from './quotes.service.js';

@Module({
  controllers: [QuotesController],
  providers: [QuotesService],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const c = await safeFetch(`${baseUrl}/quotes/count`);
      const r = await safeFetch(`${baseUrl}/quotes/random`);
      const count = asRecord(c.json)?.['count'];
      const quote = asRecord(r.json)?.['quote'];
      return [
        {
          label: 'GET /quotes/count renvoie count = 3',
          passed: c.status === 200 && count === 3,
          detail: `Statut ${c.status}, reçu : ${c.text}`,
        },
        {
          label: 'GET /quotes/random renvoie une citation non vide',
          passed: r.status === 200 && typeof quote === 'string' && quote.length > 0,
          detail: `Statut ${r.status}, reçu : ${r.text}`,
        },
      ];
    },
  },

  // =========================================================================
  // 6. MODULES & IMPORTS
  // =========================================================================
  {
    id: 'ex-06-modules',
    number: 6,
    chapter: CH2,
    title: 'Organiser avec un Module dédié',
    subtitle: 'Regrouper une feature dans NotesModule et l’importer',
    duration: '6 min',
    concept: {
      intro:
        'Un @Module() ne traite aucune requête : c’est le câblage qui regroupe les controllers et services d’une fonctionnalité. Le module parent l’active en le listant dans imports: [...].',
      keyPoints: [
        'Chaque domaine (notes, users, auth...) a son propre Module.',
        'Sans imports: [NotesModule] dans le parent, les routes de NotesController ne sont jamais enregistrées (404).',
      ],
      symfonyParallel:
        'Un peu comme activer un Bundle dans config/bundles.php, mais à l’échelle de chaque feature de ton app.',
    },
    mission: {
      summary: 'Complète NotesModule et importe-le dans SandboxModule pour activer GET /notes.',
      steps: [
        'Dans notes/notes.module.ts, déclare NotesController dans controllers et NotesService dans providers.',
        'Dans sandbox.module.ts, ajoute NotesModule dans imports: [NotesModule].',
      ],
    },
    hints: [
      'Dans notes.module.ts : @Module({ controllers: [NotesController], providers: [NotesService] })',
      'Dans sandbox.module.ts : @Module({ imports: [NotesModule] })',
    ],
    starterFiles: [
      {
        path: 'notes/notes.service.ts',
        content: `import { Injectable } from '@nestjs/common';

@Injectable()
export class NotesService {
  findAll() {
    return [{ id: 1, title: 'Première note' }];
  }
}
`,
      },
      {
        path: 'notes/notes.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';
import { NotesService } from './notes.service.js';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  findAll() {
    return this.notesService.findAll();
  }
}
`,
      },
      {
        path: 'notes/notes.module.ts',
        content: `import { Module } from '@nestjs/common';
import { NotesController } from './notes.controller.js';
import { NotesService } from './notes.service.js';

@Module({
  // TODO : déclare controllers et providers
})
export class NotesModule {}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { NotesModule } from './notes/notes.module.js';

@Module({
  // TODO : importe NotesModule
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'notes/notes.service.ts',
        content: `import { Injectable } from '@nestjs/common';

@Injectable()
export class NotesService {
  findAll() {
    return [{ id: 1, title: 'Première note' }];
  }
}
`,
      },
      {
        path: 'notes/notes.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';
import { NotesService } from './notes.service.js';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  findAll() {
    return this.notesService.findAll();
  }
}
`,
      },
      {
        path: 'notes/notes.module.ts',
        content: `import { Module } from '@nestjs/common';
import { NotesController } from './notes.controller.js';
import { NotesService } from './notes.service.js';

@Module({
  controllers: [NotesController],
  providers: [NotesService],
})
export class NotesModule {}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { NotesModule } from './notes/notes.module.js';

@Module({
  imports: [NotesModule],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const res = await safeFetch(`${baseUrl}/notes`);
      const isArr = Array.isArray(res.json);
      return [
        {
          label: 'GET /notes répond 200 et renvoie le tableau de notes',
          passed: res.status === 200 && isArr && (res.json as unknown[]).length >= 1,
          detail: res.status === 200 ? `Reçu : ${res.text}` : `Statut ${res.status} (module bien importé ?).`,
        },
      ];
    },
  },

  // =========================================================================
  // 7. PARTAGER UN SERVICE ENTRE 2 MODULES (exports)
  // =========================================================================
  {
    id: 'ex-07-exports',
    number: 7,
    chapter: CH2,
    title: 'Partager un Service (exports)',
    subtitle: 'Comprendre l’encapsulation des modules NestJS',
    duration: '6 min',
    concept: {
      intro:
        'Par défaut, un Service est PRIVÉ à son module. Pour qu’un autre module puisse l’injecter, il faut 2 choses : le module fournisseur doit l’ajouter dans exports: [...], et le module consommateur doit l’importer via imports: [...].',
      keyPoints: [
        'Ne re-déclare jamais un service d’un autre module dans providers : importe son module !',
        'Sans exports: [FormatService], Nest lève une erreur d’injection au démarrage.',
      ],
      symfonyParallel:
        'C’est LA grande différence avec Symfony où le container est global : ici chaque module décide ce qu’il expose.',
    },
    mission: {
      summary: 'Exporte FormatService depuis FormatModule pour que ReportController puisse l’injecter.',
      steps: [
        'Dans format/format.module.ts, ajoute exports: [FormatService].',
        'Dans sandbox.module.ts, ajoute imports: [FormatModule].',
        'Dans report.controller.ts, injecte FormatService et retourne { formatted: this.formatService.shout(\'nestjs\') }.',
      ],
    },
    hints: [
      'FormatModule doit avoir à la fois providers: [FormatService] ET exports: [FormatService].',
      'Dans ReportController : constructor(private readonly formatService: FormatService) {}',
    ],
    starterFiles: [
      {
        path: 'format/format.service.ts',
        content: `import { Injectable } from '@nestjs/common';

@Injectable()
export class FormatService {
  shout(text: string): string {
    return text.toUpperCase() + '!';
  }
}
`,
      },
      {
        path: 'format/format.module.ts',
        content: `import { Module } from '@nestjs/common';
import { FormatService } from './format.service.js';

@Module({
  providers: [FormatService],
  // TODO : exporte FormatService pour les autres modules
})
export class FormatModule {}
`,
      },
      {
        path: 'report.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';
import { FormatService } from './format/format.service.js';

@Controller('report')
export class ReportController {
  // TODO : injecte FormatService

  @Get()
  getReport() {
    // TODO : retourne { formatted: this.formatService.shout('nestjs') }
    return { formatted: '' };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { FormatModule } from './format/format.module.js';
import { ReportController } from './report.controller.js';

@Module({
  // TODO : importe FormatModule
  controllers: [ReportController],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'format/format.service.ts',
        content: `import { Injectable } from '@nestjs/common';

@Injectable()
export class FormatService {
  shout(text: string): string {
    return text.toUpperCase() + '!';
  }
}
`,
      },
      {
        path: 'format/format.module.ts',
        content: `import { Module } from '@nestjs/common';
import { FormatService } from './format.service.js';

@Module({
  providers: [FormatService],
  exports: [FormatService],
})
export class FormatModule {}
`,
      },
      {
        path: 'report.controller.ts',
        content: `import { Controller, Get } from '@nestjs/common';
import { FormatService } from './format/format.service.js';

@Controller('report')
export class ReportController {
  constructor(private readonly formatService: FormatService) {}

  @Get()
  getReport() {
    return { formatted: this.formatService.shout('nestjs') };
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { FormatModule } from './format/format.module.js';
import { ReportController } from './report.controller.js';

@Module({
  imports: [FormatModule],
  controllers: [ReportController],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const res = await safeFetch(`${baseUrl}/report`);
      return [
        {
          label: 'GET /report renvoie { "formatted": "NESTJS!" }',
          passed: res.status === 200 && asRecord(res.json)?.['formatted'] === 'NESTJS!',
          detail: res.status === 200 ? `Reçu : ${res.text}` : `Statut ${res.status}.`,
        },
      ];
    },
  },

  // =========================================================================
  // 8. PROVIDER PERSONNALISÉ (useValue & @Inject)
  // =========================================================================
  {
    id: 'ex-08-custom-provider',
    number: 8,
    chapter: CH2,
    title: 'Provider personnalisé (useValue)',
    subtitle: 'Injecter une valeur ou une config via un token @Inject()',
    duration: '6 min',
    concept: {
      intro:
        'Un provider n’est pas obligatoirement une classe ! Avec { provide: \'TOKEN\', useValue: ... }, tu peux injecter un objet de configuration, une constante ou un mock dans n’importe quel service ou controller.',
      keyPoints: [
        'Déclaration dans le module : { provide: \'APP_CONFIG\', useValue: { appName: \'ToolBox\', version: \'1.0\' } }.',
        'Injection dans le constructeur : @Inject(\'APP_CONFIG\') private readonly config: AppConfig.',
      ],
      symfonyParallel:
        'Comme injecter un paramètre YAML (%app.name%) dans un service Symfony.',
    },
    mission: {
      summary: 'Déclare le provider APP_CONFIG dans SandboxModule et injecte-le dans ConfigController.',
      steps: [
        'Dans sandbox.module.ts, ajoute le provider { provide: \'APP_CONFIG\', useValue: { appName: \'ToolBox\', version: \'1.0\' } }.',
        'Dans config.controller.ts, injecte-le avec @Inject(\'APP_CONFIG\') et retourne-le dans GET /config.',
      ],
    },
    hints: [
      'constructor(@Inject(\'APP_CONFIG\') private readonly config: { appName: string; version: string }) {}',
      'Dans getConfig() : return this.config;',
    ],
    starterFiles: [
      {
        path: 'config.controller.ts',
        content: `import { Controller, Get, Inject } from '@nestjs/common';

interface AppConfig {
  appName: string;
  version: string;
}

@Controller('config')
export class ConfigController {
  // TODO : injecte le token 'APP_CONFIG' avec @Inject('APP_CONFIG')

  @Get()
  getConfig() {
    // TODO : retourne this.config
    return {};
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { ConfigController } from './config.controller.js';

@Module({
  controllers: [ConfigController],
  providers: [
    // TODO : { provide: 'APP_CONFIG', useValue: { appName: 'ToolBox', version: '1.0' } }
  ],
})
export class SandboxModule {}
`,
      },
    ],
    solutionFiles: [
      {
        path: 'config.controller.ts',
        content: `import { Controller, Get, Inject } from '@nestjs/common';

interface AppConfig {
  appName: string;
  version: string;
}

@Controller('config')
export class ConfigController {
  constructor(@Inject('APP_CONFIG') private readonly config: AppConfig) {}

  @Get()
  getConfig() {
    return this.config;
  }
}
`,
      },
      {
        path: 'sandbox.module.ts',
        content: `import { Module } from '@nestjs/common';
import { ConfigController } from './config.controller.js';

@Module({
  controllers: [ConfigController],
  providers: [
    {
      provide: 'APP_CONFIG',
      useValue: { appName: 'ToolBox', version: '1.0' },
    },
  ],
})
export class SandboxModule {}
`,
      },
    ],
    runChecks: async (baseUrl) => {
      const res = await safeFetch(`${baseUrl}/config`);
      const body = asRecord(res.json);
      return [
        {
          label: 'GET /config renvoie { appName: "ToolBox", version: "1.0" }',
          passed:
            res.status === 200 &&
            body?.['appName'] === 'ToolBox' &&
            body?.['version'] === '1.0',
          detail: res.status === 200 ? `Reçu : ${res.text}` : `Statut ${res.status}.`,
        },
      ];
    },
  },
];
