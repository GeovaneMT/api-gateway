import { ConfigModule } from '@nestjs/config'
import { ThrottlerModule } from '@nestjs/throttler'

import { AppService } from '@/app.service'
import { AppController } from '@/app.controller'

import { ProxyModule } from '@/proxy/proxy.module'
import { MiddlewareModule } from '@/middleware/middleware.module'

import { LoggingMiddleware } from '@/middleware/logging/logging.middleware'

import {
  Module,
  type NestModule,
  type MiddlewareConsumer,
} from '@nestjs/common'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        ttl: 60 * 1000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),
    ProxyModule,
    MiddlewareModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggingMiddleware).forRoutes('*')
  }
}
