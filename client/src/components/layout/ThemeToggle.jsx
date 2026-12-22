import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ compact = false }) {
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("quizhub-theme") === "dark";
  });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("quizhub-theme", dark ? "dark" : "light");
  }, [dark]);
  return <button type="button" onClick={() => setDark(value => !value)}
    aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
    title={dark ? "Light mode" : "Dark mode"}
    className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-100 ${compact ? "" : "px-3"}`}>
    {dark ? <Sun size={18}/> : <Moon size={18}/>}
    {!compact && <span className="text-sm font-medium">{dark ? "Light" : "Dark"}</span>}
  </button>;
}
