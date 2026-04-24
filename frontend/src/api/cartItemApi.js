import axiosClient from "./axiosClient";

const cartItemApi = {
  // POST: api/cartitem
  addItem(data) {
    return axiosClient.post("/cartitem", data);
  },

  // PUT: api/cartitem/{id}
  updateQuantity(id, data) {
    return axiosClient.put(`/cartitem/${id}`, data);
  },

  // DELETE: api/cartitem/{id}
  delete(id) {
    return axiosClient.delete(`/cartitem/${id}`);
  },

  // GET: api/cartitem/cart/{cartId}
  getByCart(cartId) {
    return axiosClient.get(`/cartitem/cart/${cartId}`);
  },

  // PUT: api/cartitem/increase/{id}
  increase(id) {
    return axiosClient.put(`/cartitem/increase/${id}`);
  },

  // PUT: api/cartitem/decrease/{id}
  decrease(id) {
    return axiosClient.put(`/cartitem/decrease/${id}`);
  },
};

export default cartItemApi;