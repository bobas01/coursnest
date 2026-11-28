import { defineConfig } from 'prisma/config';

// Configuration de la CLI Prisma (migrations, génération du client).
// La base SQLite est le fichier prisma/dev.db, relatif à ce dossier backend/.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: 'file:./prisma/dev.db',
  },
});
