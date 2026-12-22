import api from "./api";

//////////////////////////////////////////////////////
// Update Profile
//////////////////////////////////////////////////////

export const updateProfile = async (data) => {
  const response = await api.put(
    "/users/profile",
    data
  );

  return response.data;
};

//////////////////////////////////////////////////////
// Change Password
//////////////////////////////////////////////////////

export const changePassword = async (
  currentPassword,
  newPassword
) => {
  const response = await api.put(
    "/users/password",
    {
      currentPassword,
      newPassword,
    }
  );

  return response.data;
};

//////////////////////////////////////////////////////
// Update Notification Settings
//////////////////////////////////////////////////////

export const updateNotificationSettings = async (
  emailNotifications,
  quizNotifications
) => {
  const response = await api.put(
    "/users/notifications",
    {
      emailNotifications,
      quizNotifications,
    }
  );

  return response.data;
};