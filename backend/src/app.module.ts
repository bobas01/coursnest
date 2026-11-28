import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { SandboxModule } from './sandbox/sandbox.module.js';

@Module({
  imports: [PrismaModule, SandboxModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
