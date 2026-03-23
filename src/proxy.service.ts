import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { catchError, finalize, map, Observable, of } from 'rxjs';
import { AxiosError } from 'axios';
import * as fs from 'node:fs';
import * as FormData from 'form-data';

@Injectable()
export class ProxyService {
  private readonly currentDirectory: string;

  constructor(
    private readonly httpService: HttpService,
    private configService: ConfigService,
  ) {
    // Get the current directory from the config for file uploads
    this.currentDirectory = configService.get<string>('uploadDir');
    console.log(this.configService.get('apiKey.picwish'));
  }

  picWishAPIProxy(request: Request, body, image: Express.Multer.File) {
    const picwishUrl = this.configService.get<string>('urls.removeBg');

    const format = request.body['format'];
    const apiKey = this.configService.get<string>('apiKey.picsart');
    let imageExtension = null;
    if (image.mimetype === 'image/jpeg') {
      imageExtension = 'jpg';
    } else if (image.mimetype === 'image/png') {
      imageExtension = 'png';
    }

    fs.writeFileSync(
      `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
      image.buffer,
    );

    // Create a file stream
    const file = fs.readFileSync(
      `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
    );

    const formData = new FormData();
    formData.append('image', file, {
      filename: image.fieldname,
      contentType: image.mimetype,
    });
    formData.append('format', format);

    return this.httpService
      .post(picwishUrl, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-Picsart-API-Key': apiKey,
          accept: 'application/json',
        },
      })
      .pipe(
        finalize(() => {
          fs.rmSync(
            `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
          );
          console.log('File deleted');
        }),
      );
  }

  picWishAPIColorizeProxy(request: Request, body, image: Express.Multer.File) {
    const picstartUrl = this.configService.get<string>('urls.picwish');
    // Get the fields from the request body

    const sync = request.body['sync'];
    const format = request.body['format'];
    const return_type = request.body['return_type'];
    const apiKey = this.configService.get<string>('apiKey.picwish');
    let imageExtension = null;
    if (image.mimetype === 'image/jpeg') {
      imageExtension = 'jpg';
    } else if (image.mimetype === 'image/png') {
      imageExtension = 'png';
    }

    fs.writeFileSync(
      `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
      image.buffer,
    );

    // Create a file stream
    const file = fs.readFileSync(
      `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
    );

    const formData = new FormData();
    formData.append('image_file', file, {
      filename: image.fieldname,
      contentType: image.mimetype,
    });

    formData.append('sync', sync);
    formData.append('return_type', return_type);

    return this.httpService
      .post(`${picstartUrl}/colorization`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-API-KEY': apiKey,
          accept: 'application/json',
        },
      })
      .pipe(
        finalize(() => {
          fs.rmSync(
            `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
          );
          console.log('File deleted');
        }),
      );
  }

  picStartAPIProxy(request: Request, body, image: Express.Multer.File) {
    const picstartUrl = this.configService.get<string>('proxy.picstart');
    // Get the fields from the request body

    const upscale_factor = request.body['upscale_factor'];
    const format = request.body['format'];
    const mode = request.body['mode'];
    const apiKey = this.configService.get<string>('apiKey.picsart');
    let imageExtension = null;
    if (image.mimetype === 'image/jpeg') {
      imageExtension = 'jpg';
    } else if (image.mimetype === 'image/png') {
      imageExtension = 'png';
    }

    fs.writeFileSync(
      `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
      image.buffer,
    );

    // Create a file stream
    const file = fs.readFileSync(
      `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
    );

    const formData = new FormData();
    formData.append('image', file, {
      filename: image.fieldname,
      contentType: image.mimetype,
    });
    formData.append('upscale_factor', upscale_factor);
    formData.append('format', format);
    formData.append('mode', mode);

    return this.httpService
      .post(picstartUrl, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-Picsart-API-Key': apiKey,
          accept: 'application/json',
        },
      })
      .pipe(
        finalize(() => {
          fs.rmSync(
            `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
          );
          console.log('File deleted');
        }),
      );
  }

  picWishAPIImgCompressProxy(
    request: Request,
    body,
    image: Express.Multer.File,
  ) {
    const picstartUrl = this.configService.get<string>('urls.picwish');
    // Get the fields from the request body

    const sync = request.body['sync'];
    const format = request.body['format'];
    const return_type = request.body['return_type'];
    const apiKey = this.configService.get<string>('apiKey.picwish');
    let imageExtension = null;
    if (image.mimetype === 'image/jpeg') {
      imageExtension = 'jpg';
    } else if (image.mimetype === 'image/png') {
      imageExtension = 'png';
    }

    fs.writeFileSync(
      `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
      image.buffer,
    );

    // Create a file stream
    const file = fs.readFileSync(
      `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
    );

    const formData = new FormData();
    formData.append('image_file', file, {
      filename: image.fieldname,
      contentType: image.mimetype,
    });

    formData.append('sync', sync);
    formData.append('return_type', return_type);

    return this.httpService
      .post(`${picstartUrl}/imgcompress`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-API-KEY': apiKey,
          accept: 'application/json',
        },
      })
      .pipe(
        finalize(() => {
          fs.rmSync(
            `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
          );
          console.log('File deleted');
        }),
      );
  }

  bubbleCheckCredit(email: string, id: string) {
    const BUBBLE_API_KEY = this.configService.get('apiKey.bubble');
    const bubbleUrl = this.configService.get('environment');

    return this.httpService
      .post(
        `${bubbleUrl}check_cost`,
        {
          email,
          id,
        },
        {
          headers: {
            Authorization: `Bearer ${BUBBLE_API_KEY}`,
            'Content-type': 'application/json',
          },
        },
      )
      .pipe(
        map((response) => {
          console.log(response);
          return response;
        }),
      );
  }

  demoResponse() {
    return of({
      data: {
        data: {
          id: 'c4a0a685-6cce-4910-9003-090d46d10835',
          url: 'https://wxtechhk.oss-cn-hongkong.aliyuncs.com/tasks/output/colorize/c4a0a685-6cce-4910-9003-090d46d10835.jpg?x-oss-credential=LTAI5tGjJnh66c1txANiRBQN/20241122/cn-hongkong/oss/aliyun_v4_request&x-oss-date=20241122T174503Z&x-oss-expires=3600&x-oss-signature=2fcccde1279c5908014cfabd2083984e23230d4bd0047151891edb79f9755bcc&x-oss-signature-version=OSS4-HMAC-SHA256',
        },
        status: 'success',
      },
    });
  }

  bubbleHandleCredit(email: string, id: string, cost: number) {
    const BUBBLE_API_KEY = this.configService.get('apiKey.bubble');
    const bubbleUrl = this.configService.get('environment');

    return this.httpService
      .post(
        `${bubbleUrl}credit_cost`,
        {
          email,
          id,
          cost,
        },
        {
          headers: {
            Authorization: `Bearer ${BUBBLE_API_KEY}`,
            'Content-type': 'application/json',
          },
        },
      )
      .pipe(
        map((response) => {
          console.log(response);
          return response;
        }),
      );
  }
}
