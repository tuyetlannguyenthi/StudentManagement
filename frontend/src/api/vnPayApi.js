import axiosClient from "./axiosClient";

const vnPayApi = {
  checkAvailability: () => axiosClient.get("/vnpay/availability"),
  createPayment: (orderId) => axiosClient.post("/vnpay/create", { orderId }),
  // callback handled on backend
};

export default vnPayApi;
