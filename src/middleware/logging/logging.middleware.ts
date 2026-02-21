import { Logger, Injectable, NestMiddleware } from '@nestjs/common'
import type { Request, Response, NextFunction } from 'express'

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger(LoggingMiddleware.name)

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, originalUrl, ip } = req
    const userAgent = req.get('user-agent') ?? ''
    const startTime = Date.now()

    this.logger.log(
      `
       Incoming request: ${method} ${originalUrl} 
       - IP: ${ip} 
       - User-Agent: ${userAgent}`,
    )

    res.on('finish', () => {
      const { statusCode } = res
      const contentLength = String(res.getHeader('content-length') ?? 0)
      const duration = Date.now() - startTime

      this.logger.log(
        `
         Outgoing response: ${method} ${originalUrl}
         - Status: ${statusCode} 
         - Content-Length: ${contentLength ?? 0} 
         - Duration: ${duration}ms`,
      )

      if (statusCode >= 400) {
        this.logger.error(
          `
           Error response: ${method} ${originalUrl}
           - Status: ${statusCode} 
           - Duration: ${duration}ms`,
        )
      }
    })

    res.on('error', (error) => {
      this.logger.error(
        `
         Error response: ${method} ${originalUrl} 
         - Error: ${error.message}`,
      )
    })

    req.on('timeout', () => {
      this.logger.warn(
        `
         Request Timeout: ${method} ${originalUrl} 
         - Duration: ${Date.now() - startTime}ms`,
      )
    })

    next()
  }
}
