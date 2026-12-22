import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";

//////////////////////////////////////////////////////
// Get All Users
//////////////////////////////////////////////////////

export const getAllUsersService = async () => {
  return await prisma.user.findMany({
    where: { role: "STUDENT" },
    orderBy: { createdAt: "desc" },

    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      emailNotifications: true,
      quizNotifications: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { attempts: true } },
      attempts: { where: { isSubmitted: true }, select: { percentage: true } },
    },
  }).then(users => users.map(user => {
    const scores = user.attempts.map(attempt => Number(attempt.percentage || 0));
    const { attempts, ...profile } = user;
    return {
      ...profile,
      performance: {
        quizzesAttempted: attempts.length,
        averageScore: scores.length ? scores.reduce((a,b)=>a+b,0)/scores.length : 0,
        highestScore: scores.length ? Math.max(...scores) : 0
      }
    };
  }));
};

//////////////////////////////////////////////////////
// Get User By ID
//////////////////////////////////////////////////////

export const getUserByIdService = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id: Number(id) },
    select: {
      id: true, name: true, email: true, role: true, isActive: true,
      emailNotifications: true, quizNotifications: true, createdAt: true, updatedAt: true,
      attempts: {
        where: { isSubmitted: true },
        include: { quiz: { select: { id: true, title: true } }, result: true },
        orderBy: { submittedAt: "desc" }
      }
    }
  });
  if (!user) throw new Error("User not found");
  const scores = user.attempts.map(a => Number(a.percentage || 0));
  return {
    ...user,
    performance: {
      quizzesAttempted: user.attempts.length,
      averageScore: scores.length ? scores.reduce((a,b) => a+b,0)/scores.length : 0,
      highestScore: scores.length ? Math.max(...scores) : 0
    }
  };
};

//////////////////////////////////////////////////////
// Update User
//////////////////////////////////////////////////////

export const updateUserService = async (id, data) => {
  const userId = Number(id);

  const existingUser = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!existingUser) {
    throw new Error("User not found");
  }

  //////////////////////////////////////////////////////
  // Check Email Duplicate
  //////////////////////////////////////////////////////

  if (
    data.email &&
    data.email !== existingUser.email
  ) {
    const emailExists = await prisma.user.findUnique({
      where: {
        email: String(data.email).trim().toLowerCase(),
      },
    });

    if (emailExists) {
      throw new Error("Email already exists");
    }
  }

  //////////////////////////////////////////////////////
  // Prepare Update Data
  //////////////////////////////////////////////////////

  const updateData = {};

  if (data.name !== undefined) {
    updateData.name = data.name;
  }

  if (data.email !== undefined) {
    updateData.email = String(data.email).trim().toLowerCase();
  }

  if (data.role !== undefined) {
    updateData.role = data.role;
  }

  if (data.isActive !== undefined && Boolean(data.isActive) !== existingUser.isActive) {
    updateData.isActive = Boolean(data.isActive);
    updateData.tokenVersion = { increment: 1 };
  }

  //////////////////////////////////////////////////////
  // Update User
  //////////////////////////////////////////////////////

  return await prisma.user.update({
    where: {
      id: userId,
    },

    data: updateData,

    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      emailNotifications: true,
      quizNotifications: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

//////////////////////////////////////////////////////
// Update Profile
//////////////////////////////////////////////////////

export const updateProfileService = async (
  userId,
  data
) => {
  const id = Number(userId);

  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  //////////////////////////////////////////////////////
  // Check Email
  //////////////////////////////////////////////////////

  if (
    data.email &&
    data.email !== user.email
  ) {
    const emailExists = await prisma.user.findUnique({
      where: {
        email: String(data.email).trim().toLowerCase(),
      },
    });

    if (emailExists) {
      throw new Error("Email already exists");
    }
  }

  //////////////////////////////////////////////////////
  // Update Profile
  //////////////////////////////////////////////////////

  return await prisma.user.update({
    where: {
      id,
    },

    data: {
      ...(data.name !== undefined && {
        name: data.name,
      }),

      ...(data.email !== undefined && {
        email: String(data.email).trim().toLowerCase(),
      }),
    },

    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      emailNotifications: true,
      quizNotifications: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

//////////////////////////////////////////////////////
// Change Password
//////////////////////////////////////////////////////

export const changePasswordService = async (
  userId,
  currentPassword,
  newPassword
) => {
  const id = Number(userId);

  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  //////////////////////////////////////////////////////
  // Check Current Password
  //////////////////////////////////////////////////////

  const isPasswordCorrect = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!isPasswordCorrect) {
    throw new Error(
      "Current password is incorrect"
    );
  }

  //////////////////////////////////////////////////////
  // Validate New Password
  //////////////////////////////////////////////////////

  if (
    !newPassword ||
    newPassword.length < 8
  ) {
    throw new Error(
      "New password must be at least 8 characters"
    );
  }

  //////////////////////////////////////////////////////
  // Hash New Password
  //////////////////////////////////////////////////////

  const hashedPassword = await bcrypt.hash(
    newPassword,
    10
  );

  //////////////////////////////////////////////////////
  // Update Password
  //////////////////////////////////////////////////////

  await prisma.user.update({
    where: {
      id,
    },

    data: {
      password: hashedPassword,
      tokenVersion: { increment: 1 },
    },
  });

  return {
    success: true,
    message: "Password changed successfully",
  };
};

//////////////////////////////////////////////////////
// Update Notification Settings
//////////////////////////////////////////////////////

export const updateNotificationSettingsService =
  async (
    userId,
    emailNotifications,
    quizNotifications
  ) => {
    const id = Number(userId);

    const user = await prisma.user.findUnique({
      where: {
        id,
      },
    });

    if (!user) {
      throw new Error("User not found");
    }

    return await prisma.user.update({
      where: {
        id,
      },

      data: {
        emailNotifications:
          Boolean(emailNotifications),

        quizNotifications:
          Boolean(quizNotifications),
      },

      select: {
        id: true,
        name: true,
        email: true,
        emailNotifications: true,
        quizNotifications: true,
      },
    });
  };

//////////////////////////////////////////////////////
// Delete User
//////////////////////////////////////////////////////

export const deleteUserService = async (id) => {
  const userId = Number(id);

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  await prisma.user.delete({
    where: {
      id: userId,
    },
  });

  return {
    success: true,
    message: "User deleted successfully",
  };
};

//////////////////////////////////////////////////////
// Toggle Active Status
//////////////////////////////////////////////////////

export const toggleUserStatusService = async (id) => {
  const userId = Number(id);

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return await prisma.user.update({
    where: {
      id: userId,
    },

    data: {
      isActive: !user.isActive,
      tokenVersion: { increment: 1 },
    },

    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      emailNotifications: true,
      quizNotifications: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};