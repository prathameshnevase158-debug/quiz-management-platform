import express from "express";

import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleUserStatus,
  updateProfile,
  changePassword,
  updateNotificationSettings,
} from "../controllers/userController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

import {
  updateUserValidation, updateProfileValidation,
  changePasswordValidation, notificationSettingsValidation,
} from "../validations/userValidation.js";

const router = express.Router();

//////////////////////////////////////////////////////
// Profile Settings
//////////////////////////////////////////////////////

router.put(
  "/profile",
  protect,
  updateProfileValidation,
  updateProfile
);

//////////////////////////////////////////////////////
// Change Password
//////////////////////////////////////////////////////

router.put(
  "/password",
  protect,
  changePasswordValidation,
  changePassword
);

//////////////////////////////////////////////////////
// Notification Settings
//////////////////////////////////////////////////////

router.put(
  "/notifications",
  protect,
  notificationSettingsValidation,
  updateNotificationSettings
);

//////////////////////////////////////////////////////
// Get All Users
//////////////////////////////////////////////////////

router.get(
  "/",
  protect,
  authorize("ADMIN"),
  getAllUsers
);

//////////////////////////////////////////////////////
// Get User By ID
//////////////////////////////////////////////////////

router.get(
  "/:id",
  protect,
  authorize("ADMIN"),
  getUserById
);

//////////////////////////////////////////////////////
// Update User
//////////////////////////////////////////////////////

router.put(
  "/:id",
  protect,
  authorize("ADMIN"),
  updateUserValidation,
  updateUser
);

//////////////////////////////////////////////////////
// Activate / Deactivate User
//////////////////////////////////////////////////////

router.patch(
  "/:id/status",
  protect,
  authorize("ADMIN"),
  toggleUserStatus
);

//////////////////////////////////////////////////////
// Delete User
//////////////////////////////////////////////////////

router.delete(
  "/:id",
  protect,
  authorize("ADMIN"),
  deleteUser
);

export default router;