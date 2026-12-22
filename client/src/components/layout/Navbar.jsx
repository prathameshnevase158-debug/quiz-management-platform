import ThemeToggle from "./ThemeToggle";
import {
  Bell,
  Search,
  ChevronDown,
} from "lucide-react";

const Navbar = () => {
  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">

      {/* Left */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Dashboard
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Welcome back 👋
        </p>
      </div>

      {/* Right */}

      <div className="flex items-center gap-5">
        <ThemeToggle compact />

        {/* Search */}

        <div className="hidden md:flex items-center gap-3 bg-slate-100 rounded-xl px-4 py-3 w-80">

          <Search size={18} className="text-slate-500" />

          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none flex-1 text-sm"
          />

        </div>

        {/* Notification */}

        <button className="relative p-3 rounded-xl bg-slate-100 hover:bg-slate-200 transition">

          <Bell size={20} />

          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500"></span>

        </button>

        {/* Profile */}

        <button className="flex items-center gap-3 hover:bg-slate-100 rounded-xl px-3 py-2 transition">

          <img
            src="https://ui-avatars.com/api/?name=Admin&background=4f46e5&color=fff"
            alt="Admin"
            className="w-11 h-11 rounded-full"
          />

          <div className="text-left hidden md:block">

            <p className="font-semibold text-slate-800">
              Admin
            </p>

            <p className="text-sm text-slate-500">
              Administrator
            </p>

          </div>

          <ChevronDown size={18} />

        </button>

      </div>

    </header>
  );
};

export default Navbar;