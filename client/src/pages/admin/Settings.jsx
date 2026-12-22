import { useEffect, useState } from "react";
import {
  User,
  Lock,
  Bell,
  Save,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  updateProfile,
  changePassword,
  updateNotificationSettings,
} from "../../services/settingsService";

const Settings = () => {
  //////////////////////////////////////////////////////
  // Profile State
  //////////////////////////////////////////////////////

  const [name, setName] = useState("Admin");
  const [email, setEmail] = useState("admin@gmail.com");

  //////////////////////////////////////////////////////
  // Password State
  //////////////////////////////////////////////////////

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  //////////////////////////////////////////////////////
  // Notification State
  //////////////////////////////////////////////////////

  const [emailNotifications, setEmailNotifications] =
    useState(true);

  const [quizNotifications, setQuizNotifications] =
    useState(true);

  //////////////////////////////////////////////////////
  // Loading State
  //////////////////////////////////////////////////////

  const [savingProfile, setSavingProfile] =
    useState(false);

  const [savingPassword, setSavingPassword] =
    useState(false);

  const [savingNotifications, setSavingNotifications] =
    useState(false);

  //////////////////////////////////////////////////////
  // Load Saved Settings
  //////////////////////////////////////////////////////

  useEffect(() => {
    const savedEmailNotifications =
      localStorage.getItem(
        "emailNotifications"
      );

    const savedQuizNotifications =
      localStorage.getItem(
        "quizNotifications"
      );

    if (
      savedEmailNotifications !== null
    ) {
      setEmailNotifications(
        savedEmailNotifications === "true"
      );
    }

    if (
      savedQuizNotifications !== null
    ) {
      setQuizNotifications(
        savedQuizNotifications === "true"
      );
    }
  }, []);

  //////////////////////////////////////////////////////
  // Save Profile
  //////////////////////////////////////////////////////

  const handleSaveProfile = async () => {
    try {
      if (!name.trim()) {
        toast.error("Name is required");
        return;
      }

      if (!email.trim()) {
        toast.error("Email is required");
        return;
      }

      setSavingProfile(true);

      const response = await updateProfile({
        name: name.trim(),
        email: email.trim(),
      });

      toast.success(
        response?.message ||
          "Profile updated successfully"
      );
    } catch (error) {
      console.error(
        "PROFILE UPDATE ERROR:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to update profile"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  //////////////////////////////////////////////////////
  // Change Password
  //////////////////////////////////////////////////////

  const handleChangePassword = async () => {
    try {
      if (!currentPassword) {
        toast.error(
          "Current password is required"
        );
        return;
      }

      if (!newPassword) {
        toast.error(
          "New password is required"
        );
        return;
      }

      if (newPassword.length < 8) {
        toast.error(
          "New password must be at least 8 characters"
        );
        return;
      }

      setSavingPassword(true);

      const response =
        await changePassword(
          currentPassword,
          newPassword
        );

      toast.success(
        response?.message ||
          "Password changed successfully"
      );

      setCurrentPassword("");
      setNewPassword("");
    } catch (error) {
      console.error(
        "PASSWORD CHANGE ERROR:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to change password"
      );
    } finally {
      setSavingPassword(false);
    }
  };

  //////////////////////////////////////////////////////
  // Save Notifications
  //////////////////////////////////////////////////////

  const handleSaveNotifications =
    async () => {
      try {
        setSavingNotifications(true);

        const response =
          await updateNotificationSettings(
            emailNotifications,
            quizNotifications
          );

        localStorage.setItem(
          "emailNotifications",
          String(emailNotifications)
        );

        localStorage.setItem(
          "quizNotifications",
          String(quizNotifications)
        );

        toast.success(
          response?.message ||
            "Notification settings updated successfully"
        );
      } catch (error) {
        console.error(
          "NOTIFICATION UPDATE ERROR:",
          error
        );

        toast.error(
          error?.response?.data?.message ||
            "Failed to update notification settings"
        );
      } finally {
        setSavingNotifications(false);
      }
    };

  //////////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////////

  return (
    <div className="space-y-8">

      {/* Header */}

      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Settings
        </h1>

        <p className="text-slate-500 mt-2">
          Manage your account and application settings
        </p>
      </div>

      {/* Profile Settings */}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200">

        <div className="p-6 border-b border-slate-200">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-indigo-100 flex items-center justify-center">
              <User
                size={22}
                className="text-indigo-600"
              />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Profile Settings
              </h2>

              <p className="text-sm text-slate-500">
                Update your administrator profile
              </p>
            </div>

          </div>

        </div>

        <div className="p-6">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

          </div>

          <div className="flex justify-end mt-6">

            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={savingProfile}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition disabled:opacity-60"
            >
              {savingProfile ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Profile
                </>
              )}
            </button>

          </div>

        </div>

      </div>

      {/* Change Password */}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200">

        <div className="p-6 border-b border-slate-200">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-purple-100 flex items-center justify-center">
              <Lock
                size={22}
                className="text-purple-600"
              />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Change Password
              </h2>

              <p className="text-sm text-slate-500">
                Update your account password
              </p>
            </div>

          </div>

        </div>

        <div className="p-6">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Current Password
              </label>

              <input
                type="password"
                value={currentPassword}
                onChange={(e) =>
                  setCurrentPassword(
                    e.target.value
                  )
                }
                placeholder="Enter current password"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                New Password
              </label>

              <input
                type="password"
                value={newPassword}
                onChange={(e) =>
                  setNewPassword(
                    e.target.value
                  )
                }
                placeholder="Enter new password"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

          </div>

          <div className="flex justify-end mt-6">

            <button
              type="button"
              onClick={handleChangePassword}
              disabled={savingPassword}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold transition disabled:opacity-60"
            >
              {savingPassword ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                  Updating...
                </>
              ) : (
                <>
                  <Lock size={18} />
                  Change Password
                </>
              )}
            </button>

          </div>

        </div>

      </div>

      {/* Notification Settings */}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200">

        <div className="p-6 border-b border-slate-200">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-emerald-100 flex items-center justify-center">
              <Bell
                size={22}
                className="text-emerald-600"
              />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Notifications
              </h2>

              <p className="text-sm text-slate-500">
                Manage notification preferences
              </p>
            </div>

          </div>

        </div>

        <div className="p-6 space-y-5">

          {/* Email Notifications */}

          <label className="flex items-center justify-between cursor-pointer">

            <div>
              <p className="font-medium text-slate-800">
                Email Notifications
              </p>

              <p className="text-sm text-slate-500">
                Receive important updates by email
              </p>
            </div>

            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) =>
                setEmailNotifications(
                  e.target.checked
                )
              }
              className="w-5 h-5 accent-indigo-600"
            />

          </label>

          {/* Quiz Notifications */}

          <label className="flex items-center justify-between cursor-pointer">

            <div>
              <p className="font-medium text-slate-800">
                Quiz Notifications
              </p>

              <p className="text-sm text-slate-500">
                Get notified about quiz activity
              </p>
            </div>

            <input
              type="checkbox"
              checked={quizNotifications}
              onChange={(e) =>
                setQuizNotifications(
                  e.target.checked
                )
              }
              className="w-5 h-5 accent-indigo-600"
            />

          </label>

          {/* Save Notifications */}

          <div className="flex justify-end pt-3">

            <button
              type="button"
              onClick={handleSaveNotifications}
              disabled={savingNotifications}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition disabled:opacity-60"
            >
              {savingNotifications ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Notifications
                </>
              )}
            </button>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Settings;