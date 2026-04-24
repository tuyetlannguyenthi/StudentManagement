import axiosClient from "./axiosClient";

const productImageApi = {
  // GET images by product
  getByProduct(productId) {
    return axiosClient.get(`/productimage/product/${productId}`);
  },

  // CREATE image (manual - optional)
  create(data) {
    return axiosClient.post("/productimage", data);
  },

  // UPLOAD image
  upload(productId, file) {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("productId", productId);

    return axiosClient.post("/productimage/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  // ⭐ SET MAIN IMAGE
  setMain(imageId) {
    return axiosClient.put(`/productimage/set-main/${imageId}`);
  },

  // 🗑 DELETE IMAGE
  delete(imageId) {
    return axiosClient.delete(`/productimage/${imageId}`);
  },
};

export default productImageApi;