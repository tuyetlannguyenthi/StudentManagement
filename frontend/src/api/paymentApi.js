import axiosClient from "./axiosClient";

const paymentMethodApi = {
  // GET: api/paymentmethod
  getAll() {
    return axiosClient.get("/paymentmethod");
  },

  // POST: api/paymentmethod
  create(data) {
    return axiosClient.post("/paymentmethod", data);
  },
};

export default paymentMethodApi;