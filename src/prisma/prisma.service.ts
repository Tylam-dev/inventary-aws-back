import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client.js';
import { AppLogger } from '../shared/logger/app-logger.service.js';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly prisma: InstanceType<typeof PrismaClient>;

  constructor(private readonly logger: AppLogger) {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    });
    this.prisma = new PrismaClient({ adapter });
  }

  get db() {
    return this.prisma;
  }

  async onModuleInit() {
    try {
      await this.prisma.$connect();
      this.logger.log('Database connection established', PrismaService.name);
    } catch (e) {
      this.logger.error('Failed to connect to database', (e as Error).stack, PrismaService.name);
      throw e;
    }
  }

  async onModuleDestroy() {
    await this.prisma.$disconnect();
  }
}
