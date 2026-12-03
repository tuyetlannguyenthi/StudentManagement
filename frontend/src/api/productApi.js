import axiosClient from "./axiosClient";

const productApi = {
  getAll: (params) => axiosClient.get("/product", { params }),
  getAllAdmin: () => axiosClient.get("/product/admin"),
  getById: (id) => axiosClient.get(`/product/${id}`),
  getByCategory: (categoryId) => axiosClient.get(`/product/category/${categoryId}`),
  getByBrand: (brandId) => axiosClient.get(`/product/brand/${brandId}`),
  create: (formData) => axiosClient.post("/product", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id, data) => {
    if (data instanceof FormData) {
      return axiosClient.post(`/product/${id}/update-form`, data, { headers: { "Content-Type": "multipart/form-data" } });
    }
    return axiosClient.put(`/product/${id}`, data);
  },
  delete: (id) => axiosClient.delete(`/product/${id}`),
  deleteMultiple: (ids) => axiosClient.delete("/product/bulk", { data: ids }),
};

export default productApi;