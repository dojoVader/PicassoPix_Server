import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpServer,
  HttpException,
} from '@nestjs/common';
import { catchError, Observable, throwError } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ConfigService } from '@nestjs/config';
import { extractEndpoint } from './utils/utils';
import { ProxyService } from './src/proxy.service';

@Injectable()
export class BubbleInterceptor implements NestInterceptor {
  constructor(
    private configService: ConfigService,
    private proxyService: ProxyService,
  ) {
  }

  customMessage(response: { status: string; statusText: string }) {
    switch (response.statusText) {
      case 'Payment Required':
        return 'Please kindly contact the admin for support';
    }
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const email = request.headers['picasso_email'];
    const id = request.headers['picasso_uid'];
    const endpointCost = this.getEndpointCost(request.url);

    return next.handle().pipe(
      catchError((error) => {
        let status = 500;
        const message = this.customMessage(error.response);
        const response: any = {
          code: 'Warning',
          description: message,
          error: message,
          notify: true,
        };

        if (error.exposeCustom_) {
          status = error.status || 500;
          response.code = error.message || 'unknown_error';

          if (error.description) {
            response.description = error.description;
          }
          if (error.exposeMeta) {
            response.meta = error.exposeMeta;
          }
        }

        return throwError(
          () => new HttpException(response, status, { cause: error }),
        );
      }),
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
