import { Controller, Get } from '@nestjs/common';

@Controller('hello')
export class HelloController {
  // TODO : ajoute @Get() et renvoie { message: 'Bonjour NestJS' }
  @Get()
  sayHello() {
    return {message:'Bonjour NestJS'};
  }
}
