import {
  Body,
  Controller,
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
import { firstValueFrom } from 'rxjs';
import { RemoveBackgroundRequest } from '../dto/requests/RemoveBackgroundRequest';
import { BubbleInterceptor } from '../BubbleInterceptor';

@UseInterceptors(BubbleInterceptor)
@Controller('api')
export class AppController {
  constructor(private readonly proxyService: ProxyService) {}

  @Post('picwish/segmentation')
  @UseInterceptors(FileInterceptor('image_file'))
  @Header('accept', 'application/json')
  @Header('Content-type', 'application/json')
  async picwish(
    @Req() request: Request,
    @Body() body: RemoveBackgroundRequest,
    @UploadedFile() image: Express.Multer.File,
    @Headers() headers: Record<string, string>,
  ): Promise<UltraResponse> {
    const { data } = await firstValueFrom(
      this.proxyService.picWishAPIProxy(request, body, image),
    );
    return data;
  }

  @Post('picwish/imgcompress')
  @UseInterceptors(FileInterceptor('image_file'))
  @Header('accept', 'application/json')
  @Header('Content-type', 'application/json')
  async picImgCompress(
    @Req() request: Request,
    @Body() body: RemoveBackgroundRequest,
    @UploadedFile() image: Express.Multer.File,
  ): Promise<{ data: { id: any; url: any }; status: string }> {
    const { data: result } = await firstValueFrom(
      this.proxyService.picWishAPIImgCompressProxy(request, body, image),
    );
    return {
      status: result.status === 200 ? 'success' : 'failed',
      data: {
        id: result.data.task_id,
        url: result.data.image,
      },
    };
  }

  @Post('picwish/colorization')
  @UseInterceptors(FileInterceptor('image_file'))
  @Header('accept', 'application/json')
  @Header('Content-type', 'application/json')
  async picColorize(
    @Req() request: Request,
    @Body() body: RemoveBackgroundRequest,
    @UploadedFile() image: Express.Multer.File,
    @Headers() headers: Record<string, string>,
  ): Promise<{ data: { id: any; url: any }; status: string }> {
    const { data: result } = await firstValueFrom(
      this.proxyService.picWishAPIColorizeProxy(request, body, image),
    );
    return {
      status: result.status === 200 ? 'success' : 'failed',
      data: {
        id: result.data.task_id,
        url: result.data.image,
      },
    };
  }

  @Post('picstart')
  @Header('accept', 'application/json')
  @UseInterceptors(FileInterceptor('image'))
  async picstart(
    @Req() request: Request,
    @Body() body: any,
    @UploadedFile() image: Express.Multer.File,
  ): Promise<UltraResponse> {
    const { data } = await firstValueFrom(
      this.proxyService.picStartAPIProxy(request, body, image),
    );
    return data;
  }
}
