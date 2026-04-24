import axiosClient from "./axiosClient";

const reviewApi = {
  // GET: api/review/product/{productId}
  getByProduct(productId) {
    return axiosClient.get(`/review/product/${productId}`);
  },

  // POST: api/review
  create(data) {
    return axiosClient.post("/review", data);
  },
};

export default reviewApi;