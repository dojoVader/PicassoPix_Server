import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { ProxyService } from './proxy.service';
import { BubbleMiddleware } from '../BubbleMiddleware';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import configuration from './config/configuration';
import { CostController } from './cost.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
      ignoreEnvFile: false,
    }),
    HttpModule,
  ],
  controllers: [AppController, CostController],
  providers: [ProxyService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): any {
    consumer.apply(BubbleMiddleware).forRoutes('api');
  }
}
