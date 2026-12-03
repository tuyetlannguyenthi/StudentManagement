import axiosClient from "./axiosClient";

const authApi = {
  login(data) {
    // Backend expects { Username, Password }
    return axiosClient.post("/User/login", {
      Username: data.username,
      Password: data.password
    });
  },

  register(data) {
    // Backend hashes Password before storing it.
    return axiosClient.post("/User", data);
  },
  logout() {
    // Backend doesn't seem to have a dedicated logout endpoint (JWT is stateless)
    // We just handle it on the frontend by removing the token
    return Promise.resolve();
  },
  getMe(id) {
    // Backend has [HttpGet("{id:int}")] in UserController
    return axiosClient.get(`/User/${id}`);
  }
};

export default authApi;
