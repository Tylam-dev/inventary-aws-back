import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { KardexModule } from './modules/kardex/kardex.module.js';
import { ParameterModule } from './modules/parameter/parameter.module.js';
import { ProductModule } from './modules/product/product.module.js';
import { WarehouseModule } from './modules/warehouse/warehouse.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UnexpectedExceptionFilter } from './shared/filters/unexpected-exception.filter.js';
import { LoggerModule } from './shared/logger/logger.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule,
    PrismaModule,
    ParameterModule,
    ProductModule,
    WarehouseModule,
    KardexModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: UnexpectedExceptionFilter },
  ],
})
export class AppModule {}
