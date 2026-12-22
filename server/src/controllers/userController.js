import { validationResult } from "express-validator";

import {
  getAllUsersService,
  getUserByIdService,
  updateUserService,
  deleteUserService,
  toggleUserStatusService,
  updateProfileService,
  changePasswordService,
  updateNotificationSettingsService,
} from "../services/userService.js";

//////////////////////////////////////////////////////
// Get All Users
//////////////////////////////////////////////////////

export const getAllUsers = async (req, res) => {
  try {
    const users = await getAllUsersService();

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get All Users Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Get User By ID
//////////////////////////////////////////////////////

export const getUserById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const user = await getUserByIdService(id);

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get User Error:", error);

    if (error.message === "User not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Update User
//////////////////////////////////////////////////////

export const updateUser = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const id = Number(req.params.id);

    const user = await updateUserService(
      id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    console.error("Update User Error:", error);

    if (
      error.message === "User not found" ||
      error.message === "Email already exists"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Update Profile
//////////////////////////////////////////////////////

export const updateProfile = async (req, res) => {
  try {
    const validation = validationResult(req);
    if (!validation.isEmpty()) return res.status(400).json({ success: false, errors: validation.array() });
    const { name, email } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await updateProfileService(
      req.user.id,
      {
        name: name.trim(),
        email: email.trim(),
      }
    );

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.error(
      "Update Profile Error:",
      error
    );

    if (
      error.message === "User not found" ||
      error.message === "Email already exists"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Change Password
//////////////////////////////////////////////////////

export const changePassword = async (req, res) => {
  try {
    const validation = validationResult(req);
    if (!validation.isEmpty()) return res.status(400).json({ success: false, errors: validation.array() });
    const {
      currentPassword,
      newPassword,
    } = req.body;

    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password is required",
      });
    }

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password is required",
      });
    }

    const result =
      await changePasswordService(
        req.user.id,
        currentPassword,
        newPassword
      );

    return res.status(200).json({
      success: true,
      message:
        result.message ||
        "Password changed successfully",
    });
  } catch (error) {
    console.error(
      "Change Password Error:",
      error
    );

    if (
      error.message ===
      "Current password is incorrect"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.message ===
      "New password must be at least 8 characters"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "User not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Update Notification Settings
//////////////////////////////////////////////////////

export const updateNotificationSettings = async (
  req,
  res
) => {
  try {
    const {
      emailNotifications,
      quizNotifications,
    } = req.body;

    if (
      typeof emailNotifications !==
      "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "emailNotifications must be true or false",
      });
    }

    if (
      typeof quizNotifications !==
      "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "quizNotifications must be true or false",
      });
    }

    const user =
      await updateNotificationSettingsService(
        req.user.id,
        emailNotifications,
        quizNotifications
      );

    return res.status(200).json({
      success: true,
      message:
        "Notification settings updated successfully",
      user,
    });
  } catch (error) {
    console.error(
      "Update Notification Settings Error:",
      error
    );

    if (error.message === "User not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Delete User
//////////////////////////////////////////////////////

export const deleteUser = async (req, res) => {
  try {
    const id = Number(req.params.id);

    await deleteUserService(id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete User Error:",
      error
    );

    if (error.message === "User not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

//////////////////////////////////////////////////////
// Activate / Deactivate User
//////////////////////////////////////////////////////

export const toggleUserStatus = async (
  req,
  res
) => {
  try {
    const id = Number(req.params.id);

    const user =
      await toggleUserStatusService(id);

    return res.status(200).json({
      success: true,
      message: `User ${
        user.isActive
          ? "Activated"
          : "Deactivated"
      } Successfully`,
      user,
    });
  } catch (error) {
    console.error(
      "Toggle User Status Error:",
      error
    );

    if (error.message === "User not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};