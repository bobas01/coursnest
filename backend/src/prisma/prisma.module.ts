import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

// @Global : PrismaService est disponible partout sans avoir à importer PrismaModule.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
