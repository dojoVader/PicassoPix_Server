export class UltraResponse {
  status: number | string;
  id: string;
  url: any;

  constructor(status: number, id: string, url: any) {
    this.status = status;
    this.id = id;
    this.url = url;
  }
}
