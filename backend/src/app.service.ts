import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      message: 'Backend NestJS prêt pour les exercices !',
    };
  }
}
