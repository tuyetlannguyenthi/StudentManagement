import axiosClient from "./axiosClient";

const productApi = {
  // GET: api/product
  getAll() {
    return axiosClient.get("/product");
  },

  // GET: api/product/{id}
  getById(id) {
    return axiosClient.get(`/product/${id}`);
  },

  // GET: api/product/category/{categoryId}
  getByCategory(categoryId) {
    return axiosClient.get(`/product/category/${categoryId}`);
  },

  // POST: api/product
  create(data) {
    return axiosClient.post("/product", data);
  },

  // PUT: api/product/{id}
  update(id, data) {
    return axiosClient.put(`/product/${id}`, data);
  },

  // DELETE: api/product/{id}
  delete(id) {
    return axiosClient.delete(`/product/${id}`);
  },

  // DELETE: api/product/bulk
  deleteMultiple(ids) {
    return axiosClient.delete("/product/bulk", {
      data: ids, // axios cần truyền body kiểu này cho DELETE
    });
  },
};

export default productApi;