import axiosClient from "./axiosClient";

const rarityApi = {
  // GET: api/rarity
  getAll() {
    return axiosClient.get("/rarity");
  },

  // GET: api/rarity/{id}
  getById(id) {
    return axiosClient.get(`/rarity/${id}`);
  },

  // POST: api/rarity
  create(data) {
    return axiosClient.post("/rarity", data);
  },

  // PUT: api/rarity/{id}
  update(id, data) {
    return axiosClient.put(`/rarity/${id}`, data);
  },

  // DELETE: api/rarity/{id}
  delete(id) {
    return axiosClient.delete(`/rarity/${id}`);
  },
};

export default rarityApi;