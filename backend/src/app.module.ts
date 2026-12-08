import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AnimatronicsModule } from './animatronics/animatronics.module';

@Module({
  imports: [PrismaModule, AnimatronicsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }