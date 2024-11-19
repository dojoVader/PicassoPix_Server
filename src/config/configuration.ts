export default () => ({
  proxy: {
    picstart: process.env.PICSART_API_BASE_URL,
    picwish: process.env.PICWISH_API_BASE_URL,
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
  environment: {
    DEV: process.env.DEVELOPMENT,
    PROD: process.env.PRODUCTION,
  },
});
