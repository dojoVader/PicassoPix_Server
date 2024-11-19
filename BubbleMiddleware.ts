import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Response, Request } from 'express';
import { ProxyService } from './src/proxy.service';
import { extractEndpoint } from './utils/utils';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class BubbleMiddleware implements NestMiddleware {
  constructor(
    private proxyService: ProxyService,
    private config: ConfigService,
  ) {
  }

  use(req: Request, res: Response, next: NextFunction) {
    const headers = req.headers;
    const endpoint = extractEndpoint(req.url);
    const endpointCost = this.getEndpointCost(endpoint);
    const email = headers['picasso_email'] as string;
    const id = (headers['picasso_uid'] as string);
    firstValueFrom(this.proxyService.bubbleCheckCredit(email, id)).then(
      (result) => {
        if (result.data.response.result.Credits > endpointCost) {
          next();
        } else {
          res
            .writeHead(404, {
              'Content-type': 'application/json',
            })
            .end(
              JSON.stringify({
                error: 'You do not have enough credit for this API endpoint',
                notify: true,
              }),
            );
        }
      },
    );
  }

  getEndpointCost(endpoint: string): number {
    const configurationCost = this.config.get('api_cost');
    switch (endpoint) {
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
