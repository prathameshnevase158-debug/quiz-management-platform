import {
  LayoutDashboard,
  FolderKanban,
  BookOpen,
  ClipboardList,
  ClipboardCheck,
  Users,
  Trophy,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { logoutUser } from "../../services/authService";

const menus = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    title: "Users",
    icon: Users,
    path: "/dashboard/users",
  },
  {
    title: "Categories",
    icon: FolderKanban,
    path: "/dashboard/categories",
  },
  {
    title: "Quizzes",
    icon: BookOpen,
    path: "/dashboard/quizzes",
  },
  {
    title: "Questions",
    icon: ClipboardList,
    path: "/dashboard/questions",
  },
  {
    title: "Quiz Attempts",
    icon: ClipboardCheck,
    path: "/dashboard/attempts",
  },
  {
    title: "Leaderboard",
    icon: Trophy,
    path: "/dashboard/leaderboard",
  },
  {
    title: "Analytics",
    icon: BarChart3,
    path: "/dashboard/analytics",
  },
  {
    title: "Settings",
    icon: Settings,
    path: "/dashboard/settings",
  },
];

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try { await logoutUser(); } catch { /* local logout still completes */ }
    navigate("/", { replace: true });
  };

  return (
    <aside className="w-72 bg-[#050816] text-white flex flex-col">

      {/* Logo */}

      <div className="h-24 border-b border-slate-800 flex items-center px-8">

        <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 flex items-center justify-center font-bold text-2xl shadow-xl">
          Q
        </div>

        <div className="ml-4">

          <h1 className="text-2xl font-bold">
            QuizHub
          </h1>

          <p className="text-slate-400 text-sm">
            Admin Panel
          </p>

        </div>

      </div>

      {/* Navigation */}

      <div className="flex-1 overflow-y-auto py-6 px-4">

        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.title}
              to={menu.path}
              className={({ isActive }) =>
                `flex items-center gap-4 rounded-2xl px-5 py-4 mb-2 transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 shadow-lg text-white"
                    : "text-slate-300 hover:bg-slate-900"
                }`
              }
            >
              <Icon size={20} />

              <span className="font-medium">
                {menu.title}
              </span>

            </NavLink>
          );
        })}

      </div>

      {/* Logout */}

      <div className="border-t border-slate-800 p-5">

        <button
          onClick={handleLogout}
          className="w-full rounded-2xl bg-red-500 hover:bg-red-600 transition-all py-4 flex items-center justify-center gap-3 font-semibold"
        >

          <LogOut size={20} />

          Logout

        </button>

      </div>

    </aside>
  );
};

export default Sidebar;