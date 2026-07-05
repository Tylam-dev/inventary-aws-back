import { Injectable, LoggerService } from '@nestjs/common'
import { createLogger, format, transports } from 'winston'

@Injectable()
export class AppLogger implements LoggerService {
  private readonly winston = createLogger({
    format: format.combine(
      format.timestamp(),
      format.errors({ stack: true }),
      format.json(),
    ),
    transports: [new transports.Console()],
  })

  log(message: string, context?: string) {
    this.winston.info({ message, context })
  }

  error(message: string, trace?: string, context?: string) {
    this.winston.error({ message, trace, context })
  }

  warn(message: string, context?: string) {
    this.winston.warn({ message, context })
  }

  debug(message: string, context?: string) {
    this.winston.debug({ message, context })
  }

  verbose(message: string, context?: string) {
    this.winston.verbose({ message, context })
  }
}
