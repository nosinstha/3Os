import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import Button from "./Button";

const KEY = "3os-theme";
const EVENT = "3os-theme-change";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => localStorage.getItem(KEY) || "light");

  useEffect(() => {
    const sync = () => setTheme(localStorage.getItem(KEY) || "light");
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  function toggle() {
    localStorage.setItem(KEY, theme === "dark" ? "light" : "dark");
    window.dispatchEvent(new Event(EVENT));
  }

  const Icon = theme === "dark" ? Moon : Sun;

  return (
    <Button variant="ghost" size="sm" pill onClick={toggle} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
      <Icon className="h-5 w-5" />
    </Button>
  );
}