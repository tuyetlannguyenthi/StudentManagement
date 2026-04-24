import axiosClient from "./axiosClient";

const userApi = {
  // GET: api/user
  getAll() {
    return axiosClient.get("/user");
  },

  // GET: api/user/{id}
  getById(id) {
    return axiosClient.get(`/user/${id}`);
  },

  // POST: api/user
  create(data) {
    return axiosClient.post("/user", data);
  },

  // PUT: api/user/{id}
  update(id, data) {
    return axiosClient.put(`/user/${id}`, data);
  },

  // DELETE: api/user/{id}
  delete(id) {
    return axiosClient.delete(`/user/${id}`);
  },
};

export default userApi;