export default () => ({
  proxy: {
    picstart: process.env.PICSART_API_BASE_URL,
    picwish: process.env.PICWISH_API_BASE_URL,
  },
  urls: {
    removeBg: process.env.PICSART_API_REMOVE_BG,
    picwish: process.env.PIC_WISH_API,
  },
  apiKey: {
    picwish: process.env.PIC_WISH_API_KEY,
    picsart: process.env.PICSART_API_KEY,
    bubble: process.env.BUBBLE_API_KEY
  },
  api_cost: {
    'AI portrait': 600,
    'AI image generator': 60,
    'AI stock photo generator': 1200,
    'AI logo generator': 1200,
    'Change background': 400,
    Colorize: 200,
    Compress: 200,
    Convert: 200,
    Vectorizer: 2400,
    'Remove bg': 200,
    Upscale: 2400,
    Enhance: 2400,
  },
  uploadDir: process.env.UPLOAD_DIR,
  environment: process.env.BUBBLE_URL,
});
