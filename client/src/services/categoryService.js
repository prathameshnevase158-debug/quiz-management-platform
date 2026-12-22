import API from "./api";

export const getCategories = async () => {
  const token = localStorage.getItem("token");

  const { data } = await API.get("/categories", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return data;
};

export const getCategoryById = async id => {
  const { data } = await API.get(`/categories/${id}`);
  return data;
};

export const createCategory = async (category) => {
  const token = localStorage.getItem("token");

  const { data } = await API.post("/categories", category, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return data;
};

export const updateCategory = async (id, category) => {
  const token = localStorage.getItem("token");

  const { data } = await API.put(`/categories/${id}`, category, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return data;
};

export const deleteCategory = async (id) => {
  const token = localStorage.getItem("token");

  const { data } = await API.delete(`/categories/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return data;
};