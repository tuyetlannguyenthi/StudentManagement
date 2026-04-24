import axiosClient from "./axiosClient";

const addressApi = {
  // GET api/address/user/{userId}
  getByUser(userId) {
    return axiosClient.get(`/address/user/${userId}`);
  },

  // POST api/address
  create(data) {
    return axiosClient.post("/address", data);
  },
};

export default addressApi;