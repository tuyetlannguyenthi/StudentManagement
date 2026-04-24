import axiosClient from "./axiosClient";

const orderDetailApi = {
  // GET: api/orderdetail/{id}
  getById(id) {
    return axiosClient.get(`/orderdetail/${id}`);
  },

  // PUT: api/orderdetail/{id}
  update(id, data) {
    return axiosClient.put(`/orderdetail/${id}`, data);
  },

  // DELETE: api/orderdetail/{id}
  delete(id) {
    return axiosClient.delete(`/orderdetail/${id}`);
  },
};

export default orderDetailApi;