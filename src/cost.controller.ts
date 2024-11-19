import {
  Body,
  Controller,
  Get,
  Header,
  Headers,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ProxyService } from './proxy.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { UltraResponse } from '../dto/response/UltraResponse';
import { firstValueFrom, map } from 'rxjs';
import { RemoveBackgroundRequest } from '../dto/requests/RemoveBackgroundRequest';

@Controller('bubble')
export class CostController {
  constructor(private readonly proxyService: ProxyService) {}

  @Get('workflow/credit_cost')
  @Header('accept', 'application/json')
  async workflow(
    @Headers() headers: Record<string, string>,
  ): Promise<UltraResponse> {
    const { data } = await firstValueFrom(
      this.proxyService
        .bubbleCheckCredit(headers['picassio_email'], headers['picassio_uid'])
        .pipe(map((response) => response.result)),
    );
    console.log(data);
    return data;
  }
}
