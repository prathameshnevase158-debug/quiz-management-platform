import API from "./api";

export const loginUser = async loginData => {
  const response = await API.post("/auth/login", loginData);
  return response.data;
};

export const logoutUser = async () => {
  try {
    await API.post("/auth/logout");
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
};
export default API;
