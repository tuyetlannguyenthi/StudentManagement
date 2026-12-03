export function getApiErrorMessage(error, fallback) {
  const data = error?.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  if (typeof data?.message === "string") return data.message;
  if (typeof data?.detail === "string") return data.detail;
  if (data?.errors && typeof data.errors === "object") {
    const firstError = Object.values(data.errors).flat().find(value => typeof value === "string");
    if (firstError) return firstError;
  }
  if (typeof data?.title === "string") return data.title;
  if (typeof error?.message === "string") return error.message;
  return fallback;
}
