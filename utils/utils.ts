
export function extractEndpoint(url: string) {
  const urlParts = url.split('/').filter((paths) => paths.length);
  return urlParts[urlParts.length - 1];
}


