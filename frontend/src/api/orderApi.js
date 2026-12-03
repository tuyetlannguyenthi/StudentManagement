import axiosClient from "./axiosClient";

const orderApi = {
  // GET: api/order
  getAll() {
    return axiosClient.get("/order");
  },

  // GET: api/order/{id}
  getById(id) {
    return axiosClient.get(`/order/${id}`);
  },

  // GET: api/order/user/{userId}
  getByUser(userId) {
    return axiosClient.get(`/order/user/${userId}`);
  },

  // POST: api/order
  create(data) {
    return axiosClient.post("/order", data);
  },

  // DELETE: api/order/{id}
  delete(id) {
    return axiosClient.delete(`/order/${id}`);
  },

  // PATCH/PUT: update order status
  updateStatus(id, status) {
    return axiosClient.patch(`/order/${id}/status`, { status });
  }
};

export default orderApi;