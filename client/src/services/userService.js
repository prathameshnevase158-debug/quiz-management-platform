import API from "./api";

export const getUsers = async () => {
  const token = localStorage.getItem("token");

  const response = await API.get("/users", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getUser = async (id) => {
  const token = localStorage.getItem("token");

  const response = await API.get(`/users/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const updateUser = async (id, data) => {
  const token = localStorage.getItem("token");

  const response = await API.put(`/users/${id}`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const toggleUserStatus = async (id) => {
  const token = localStorage.getItem("token");

  const response = await API.patch(
    `/users/${id}/status`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const deleteUser = async (id) => {
  const token = localStorage.getItem("token");

  const response = await API.delete(`/users/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const createStudent = async (data) => {
  const token = localStorage.getItem("token");

  const response = await API.post(
    "/auth/register",
    {
      name: data.name,
      email: data.email,
      password: data.password,
      role: "STUDENT",
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};