import axiosClient from "./axiosClient";

const rarityApi = {
  getAll: () => axiosClient.get("/rarity"),
  getById: (id) => axiosClient.get(`/rarity/${id}`),
  create: (data) => axiosClient.post("/rarity", data),
  update: (id, data) => axiosClient.put(`/rarity/${id}`, data),
  delete: (id) => axiosClient.delete(`/rarity/${id}`),
};

export default rarityApi;