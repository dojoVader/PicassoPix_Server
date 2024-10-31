export interface RemoveBackgroundRequest {
  sync: number;
  return_type: number;
  image_file: any;
  output_type: number;
  format: 'png' | 'jpg' | 'jpeg' | 'webp';
}
