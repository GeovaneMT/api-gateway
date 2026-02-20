import { firstValueFrom } from 'rxjs'
import { HttpService } from '@nestjs/axios'
import { Logger, Injectable } from '@nestjs/common'

import { serviceConfig, type ServiceConfigType } from '@/config/gatway.config'

import type { Method } from 'axios'

interface UserInfo {
  role: string
  email: string
  userId: string
}

interface ProxyRequestProps {
  data?: unknown
  userInfo?: UserInfo
  headers?: Record<string, string | number | boolean>

  path: string
  method: Method
  serviceName: ServiceConfigType
}

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name)

  constructor(private readonly httpService: HttpService) {}

  async proxyRequest<TResponse = unknown>({
    data,
    path,
    method,
    headers,
    userInfo,
    serviceName,
  }: ProxyRequestProps): Promise<TResponse> {
    const service = serviceConfig[serviceName]
    const url = `${service.url}${path}`

    this.logger.log(`Proxying ${method} request to ${serviceName}: ${url}`)

    const enhancedHeaders: Record<string, string | number | boolean> = {
      ...(headers ?? {}),
    }

    if (userInfo?.userId) {
      enhancedHeaders['x-user-id'] = userInfo.userId
    }

    if (userInfo?.role) {
      enhancedHeaders['x-user-role'] = userInfo.role
    }

    if (userInfo?.email) {
      enhancedHeaders['x-user-email'] = userInfo.email
    }

    try {
      const response = await firstValueFrom(
        this.httpService.request<TResponse>({
          url,
          data,
          method,
          headers: enhancedHeaders,
          timeout: service.timeout,
        }),
      )

      return response.data
    } catch (error) {
      this.logger.error(
        `Error proxying ${method} request to ${serviceName}: ${url}`,
      )
      throw error
    }
  }

  async getServiceHealth(): Promise<
    | { data: string; status: number | 'healthy' }
    | { status: 'unhealthy'; error: string }
  > {
    try {
      const service = serviceConfig.users

      const reply = await firstValueFrom(
        this.httpService.get<string>(`${service.url}/health`),
      )

      return {
        data: reply.data,
        status: reply.status,
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error'

      return {
        status: 'unhealthy',
        error: errorMessage,
      }
    }
  }
}
