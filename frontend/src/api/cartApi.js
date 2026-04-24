import axiosClient from "./axiosClient";

const cartApi = {
  // GET: api/cart
  getAll() {
    return axiosClient.get("/cart");
  },

  // GET: api/cart/{id}
  getById(id) {
    return axiosClient.get(`/cart/${id}`);
  },

  // POST: api/cart
  create(data) {
    return axiosClient.post("/cart", data);
  },

  // DELETE: api/cart/{id}
  delete(id) {
    return axiosClient.delete(`/cart/${id}`);
  },
};

export default cartApi;