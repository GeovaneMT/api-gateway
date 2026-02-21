import { LoggingMiddleware } from '@/middleware/logging/logging.middleware'

describe('LoggingMiddleware', () => {
  it('should be defined', () => {
    expect(new LoggingMiddleware()).toBeDefined()
  })
})
