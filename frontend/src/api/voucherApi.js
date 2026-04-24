import axiosClient from "./axiosClient";

const voucherApi = {
  // GET: api/voucher
  getAll() {
    return axiosClient.get("/voucher");
  },

  // POST: api/voucher
  create(data) {
    return axiosClient.post("/voucher", data);
  },

  // DELETE: api/voucher/{id}
  delete(id) {
    return axiosClient.delete(`/voucher/${id}`);
  },
};

export default voucherApi;