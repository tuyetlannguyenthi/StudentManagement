import axiosClient from "./axiosClient";

const brandApi = {
  // GET: api/brand
  getAll() {
    return axiosClient.get("/brand");
  },

  // GET: api/brand/{id}
  getById(id) {
    return axiosClient.get(`/brand/${id}`);
  },

  // POST: api/brand
  create(data) {
    return axiosClient.post("/brand", data);
  },

  // PUT: api/brand/{id}
  update(id, data) {
    return axiosClient.put(`/brand/${id}`, data);
  },

  // DELETE: api/brand/{id}
  delete(id) {
    return axiosClient.delete(`/brand/${id}`);
  },
};

export default brandApi;