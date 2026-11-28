import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client.js';

// PrismaService = la connexion à la base de données, partagée dans toute l'application.
// Prisma 7 demande un « adaptateur » : ici, SQLite via better-sqlite3.
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    super({ adapter: new PrismaBetterSqlite3({ url: 'file:./prisma/dev.db' }) });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
