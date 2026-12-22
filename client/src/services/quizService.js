import API from "./api";

//////////////////////////////////////////////////////
// Get All Quizzes
//////////////////////////////////////////////////////

export const getQuizzes = async () => {
  const token = localStorage.getItem("token");

  const response = await API.get("/quizzes", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

//////////////////////////////////////////////////////
// Get Quiz By ID
//////////////////////////////////////////////////////

export const getQuizById = async (id) => {
  const token = localStorage.getItem("token");

  const response = await API.get(`/quizzes/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

//////////////////////////////////////////////////////
// Create Quiz
//////////////////////////////////////////////////////

export const createQuiz = async (data) => {
  const token = localStorage.getItem("token");

  const response = await API.post("/quizzes", data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

//////////////////////////////////////////////////////
// Update Quiz
//////////////////////////////////////////////////////

export const updateQuiz = async (id, data) => {
  const token = localStorage.getItem("token");

  const response = await API.put(
    `/quizzes/${id}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

//////////////////////////////////////////////////////
// Publish Quiz
//////////////////////////////////////////////////////

export const publishQuiz = async (id) => {
  const token = localStorage.getItem("token");

  const response = await API.patch(
    `/quizzes/${id}/publish`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

//////////////////////////////////////////////////////
// Unpublish Quiz
//////////////////////////////////////////////////////

export const unpublishQuiz = async (id) => {
  const token = localStorage.getItem("token");

  const response = await API.patch(
    `/quizzes/${id}/unpublish`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

//////////////////////////////////////////////////////
// Delete Quiz
//////////////////////////////////////////////////////

export const deleteQuiz = async (id) => {
  const token = localStorage.getItem("token");

  const response = await API.delete(
    `/quizzes/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};