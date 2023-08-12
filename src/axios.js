import axios from "axios";


const axiosApiInstance = axios.create({
  baseURL: 'http://137.184.242.35/v1/',
});

axiosApiInstance.interceptors.request.use(
  (config) => {
    const value = localStorage.getItem("user");
    if (value) {
      const { id, auth } = JSON.parse(value);
      config.headers = {
        Authorization: `Bearer ${auth.token}`,
        Accept: "application/json",
        "x-user-id": id,
        ...config.headers,
        "Content-Type": "application/x-www-form-urlencoded",
      };
    }
    return config;
  },
  (error) => {
    return Promise.reject(error); // Add the return statement here
  }
);

export default axiosApiInstance;
