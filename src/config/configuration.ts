export default () => ({
  proxy: {
    picstart: process.env.PICSART_API_BASE_URL,
    picwish: process.env.PICWISH_API_BASE_URL,
  },
  uploadDir: process.env.UPLOAD_DIR,
});
