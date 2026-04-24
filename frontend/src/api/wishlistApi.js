import axiosClient from "./axiosClient";

const wishlistApi = {
  // GET: api/wishlist/user/{userId}
  getByUser(userId) {
    return axiosClient.get(`/wishlist/user/${userId}`);
  },

  // POST: api/wishlist
  add(data) {
    return axiosClient.post("/wishlist", data);
  },

  // DELETE: api/wishlist/{id}
  delete(id) {
    return axiosClient.delete(`/wishlist/${id}`);
  },
};

export default wishlistApi;