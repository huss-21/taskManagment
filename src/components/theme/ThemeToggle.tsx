
import React from "react";
import { Moon, Sun } from "lucide-react";
import { useAdminTheme } from "./AdminThemeProvider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function ThemeToggle() {
  const { theme, setTheme } = useAdminTheme();

  return (
    <div className="flex items-center gap-2">
      <Switch
        id="theme-toggle"
        checked={theme === "dark"}
        onCheckedChange={() => setTheme(theme === "light" ? "dark" : "light")}
      />
      <Label htmlFor="theme-toggle" className="text-sm cursor-pointer select-none">
        {theme === "light" ? <Sun className="h-[1.2rem] w-[1.2rem]" /> : <Moon className="h-[1.2rem] w-[1.2rem]" />}
      </Label>
    </div>
  );
}
