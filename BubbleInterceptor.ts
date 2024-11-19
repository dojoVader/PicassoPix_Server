import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { catchError, finalize, map, mergeAll, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ConfigService } from '@nestjs/config';
import { extractEndpoint } from './utils/utils';
import { HttpService } from '@nestjs/axios';
import { AxiosError } from 'axios';
import { ProxyService } from './src/proxy.service';

@Injectable()
export class BubbleInterceptor implements NestInterceptor {
  constructor(
    private configService: ConfigService,
    private proxyService: ProxyService,
  ) {}
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const email = request.headers['picasso_email'];
    const id = request.headers['picasso_uid'];
    const endpointCost = this.getEndpointCost(request.url);

    return next.handle().pipe(
      tap(() => {
        this.proxyService
          .bubbleHandleCredit(email, id, endpointCost)
          .subscribe((response) => console.log(response)); // Subscribe here
      }),
    );
  }

  getEndpointCost(endpoint: string): number {
    const _endpoint = extractEndpoint(endpoint);
    const configurationCost = this.configService.get('api_cost');
    switch (_endpoint) {
      case 'imgcompress':
        return configurationCost['Compress'];
      case 'colorization':
        return configurationCost['Colorize'];
      case 'segmentation':
        return configurationCost['Remove bg'];
      case 'picstart':
        return configurationCost['Upscale'];
    }
  }
}
