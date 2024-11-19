import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { catchError, finalize, map } from 'rxjs';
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
  }

  picWishAPIProxy(request: Request, body, image: Express.Multer.File) {
    const picwishUrl = this.configService.get<string>('PICSART_API_REMOVE_BG');

    const format = request.body['format'];
    const apiKey = this.configService.get<string>('PICSART_API_KEY');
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
        catchError((error: AxiosError) => {
          console.log(error.response.data);
          throw 'An error happened!';
        }),
        finalize(() => {
          fs.rmSync(
            `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
          );
          console.log('File deleted');
        }),
      );
  }

  picWishAPIColorizeProxy(request: Request, body, image: Express.Multer.File) {
    const picstartUrl = this.configService.get<string>('PIC_WISH_API');
    // Get the fields from the request body

    const sync = request.body['sync'];
    const format = request.body['format'];
    const return_type = request.body['return_type'];
    const apiKey = this.configService.get<string>('PIC_WISH_API_KEY');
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
        catchError((error: AxiosError) => {
          console.log(error.response.data);
          throw 'An error happened!';
        }),
        finalize(() => {
          fs.rmSync(
            `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
          );
          console.log('File deleted');
        }),
      );
  }

  picStartAPIProxy(request: Request, body, image: Express.Multer.File) {
    const picstartUrl = this.configService.get<string>('PICSART_API_BASE_URL');
    // Get the fields from the request body

    const upscale_factor = request.body['upscale_factor'];
    const format = request.body['format'];
    const mode = request.body['mode'];
    const apiKey = this.configService.get<string>('PICSART_API_KEY');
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
        catchError((error: AxiosError) => {
          console.log(error.response.data);
          throw 'An error happened!';
        }),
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
    const picstartUrl = this.configService.get<string>('PIC_WISH_API');
    // Get the fields from the request body

    const sync = request.body['sync'];
    const format = request.body['format'];
    const return_type = request.body['return_type'];
    const apiKey = this.configService.get<string>('PIC_WISH_API_KEY');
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
        catchError((error: AxiosError) => {
          console.log(error.response.data);
          throw 'An error happened!';
        }),
        finalize(() => {
          fs.rmSync(
            `${this.currentDirectory}/${image.fieldname}.${imageExtension}`,
          );
          console.log('File deleted');
        }),
      );
  }

  bubbleCheckCredit(email: string, id: string) {
    const BUBBLE_API_KEY = this.configService.get('BUBBLE_API_KEY');
    const bubbleUrl =
      this.configService.get('mode') === 'development'
        ? this.configService.get('DEVELOPMENT')
        : this.configService.get('PRODUCTION');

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
        catchError((error: AxiosError) => {
          console.log(error.response.data);
          throw 'An error happened!';
        }),
      );
  }

  bubbleHandleCredit(email: string, id: string, cost: number) {
    const BUBBLE_API_KEY = this.configService.get('BUBBLE_API_KEY');
    const bubbleUrl =
      this.configService.get('mode') === 'development'
        ? this.configService.get('DEVELOPMENT')
        : this.configService.get('PRODUCTION');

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
        catchError((error: AxiosError) => {
          console.log(error.response.data);
          throw 'An error happened!';
        }),
      );
  }
}
