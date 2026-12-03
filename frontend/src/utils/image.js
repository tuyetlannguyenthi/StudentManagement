const BASE_URL = "http://127.0.0.1:5201";
export const PRODUCT_IMAGE_FALLBACK = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"><rect width="640" height="480" fill="#f1f5f9"/><rect x="250" y="150" width="140" height="130" rx="18" fill="#cbd5e1"/><path d="M280 150v-20a40 40 0 0 1 80 0v20" fill="none" stroke="#64748b" stroke-width="14"/><text x="320" y="340" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" fill="#64748b">Ảnh đang cập nhật</text></svg>'
)}`;

export const handleProductImageError = (event) => {
  const image = event.currentTarget;
  image.onerror = null;
  image.src = PRODUCT_IMAGE_FALLBACK;
};

export const toAbsoluteUrl = (url) => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  const path = url.startsWith("/")
    ? url
    : `/images/${url}`;
  return `${BASE_URL}${path}`;
};

export const getProductImages = (product) => {
  if (!product) return [];
  return product.productImages || product.ProductImages || [];
};

export const getMainProductImage = (product) => {
  const images = getProductImages(product);
  if (!images.length) return null;
  const main = images.find((img) => img?.isMain || img?.IsMain) || images[0];
  const url = main?.url || main?.Url || "";
  return toAbsoluteUrl(url);
};

export const getImageUrl = (image) => {
  if (!image) return null;
  return toAbsoluteUrl(image.url || image.Url || "");
};
