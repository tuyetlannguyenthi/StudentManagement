import axiosClient from "./axiosClient";

const categoryApi = {
  // GET: api/category
  getAll() {
    return axiosClient.get("/category");
  },

  // GET: api/category/{id}
  getById(id) {
    return axiosClient.get(`/category/${id}`);
  },

  // POST: api/category
  create(data) {
    return axiosClient.post("/category", data);
  },

  // PUT: api/category/{id}
  update(id, data) {
    return axiosClient.put(`/category/${id}`, data);
  },

  // DELETE: api/category/{id}
  delete(id) {
    return axiosClient.delete(`/category/${id}`);
  },
};

export default categoryApi;