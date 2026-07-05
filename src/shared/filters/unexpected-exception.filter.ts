import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common'
import { Request, Response } from 'express'
import { AppLogger } from '../logger/app-logger.service.js'

@Catch()
export class UnexpectedExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: AppLogger) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    let status = HttpStatus.INTERNAL_SERVER_ERROR
    let message = 'Internal server error'

    if (exception instanceof HttpException) {
      status = exception.getStatus()
      message = exception.message
      // 5xx means something unexpected happened — log it
      if (status >= 500) {
        this.logger.error(message, exception.stack, 'UnexpectedExceptionFilter')
      }
    } else {
      // Not an HttpException at all — programming error or infrastructure failure
      const error = exception instanceof Error ? exception : new Error(String(exception))
      this.logger.error(error.message, error.stack, 'UnexpectedExceptionFilter')
    }

    response.status(status).json({
      statusCode: status,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    })
  }
}
