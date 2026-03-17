"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { Logo } from "@/components/ui/logo";
import { InnerBackground } from "@/components/ui/inner-background";
import {
  LayoutDashboard,
  Bot,
  Lightbulb,
  LineChart,
  Store,
  Newspaper,
  LogOut,
  User,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "仪表盘", icon: LayoutDashboard },
  { href: "/traders", label: "AI交易员", icon: Bot },
  { href: "/strategies", label: "策略空间", icon: Lightbulb },
  { href: "/backtest", label: "策略回测", icon: LineChart },
  { href: "/market", label: "策略市场", icon: Store },
  { href: "/news", label: "实时快讯", icon: Newspaper },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <>
      {/* 全局动效背景 - 跨所有内页生效 */}
      <InnerBackground />

      {/* 角落光晕 */}
      <div
        className="fixed top-0 left-0 w-[500px] h-[500px] pointer-events-none animate-glow-breathe"
        style={{
          background: "radial-gradient(circle at 0% 0%, rgba(10,132,255,0.06) 0%, transparent 70%)",
          zIndex: 1,
        }}
      />
      <div
        className="fixed bottom-0 right-0 w-[500px] h-[500px] pointer-events-none animate-glow-breathe"
        style={{
          background: "radial-gradient(circle at 100% 100%, rgba(94,92,230,0.07) 0%, transparent 70%)",
          zIndex: 1,
          ["--delay" as string]: "2s",
        }}
      />
      <div
        className="fixed top-1/2 right-0 w-96 h-96 pointer-events-none animate-glow-breathe"
        style={{
          background: "radial-gradient(circle at 100% 50%, rgba(0,212,255,0.04) 0%, transparent 70%)",
          zIndex: 1,
          ["--delay" as string]: "4s",
        }}
      />

      {/* Sidebar 主体 */}
      <div
        className="relative flex h-screen w-64 flex-col border-r border-white/[0.06]"
        style={{ zIndex: 10, background: "rgba(0,0,0,0.82)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
      >
        {/* Logo */}
        <div className="flex h-20 items-center px-6 border-b border-white/[0.06]" style={{ overflow: "visible" }}>
          <Link href="/dashboard" className="flex items-center space-x-3">
            {/* Logo with orbit animation - same as login page */}
            <div
              className="animate-float"
              style={{ "--duration": "5s", "--delay": "0s" } as React.CSSProperties}
            >
              <div className="relative flex items-center justify-center" style={{ width: 36, height: 36 }}>
                {/* 旋转光环 1 */}
                <div
                  className="absolute rounded-full border border-blue-500/20 animate-spin"
                  style={{
                    width: 44, height: 44,
                    borderTopColor: "rgba(10,132,255,0.55)",
                    animationDuration: "6s",
                  }}
                />
                {/* 旋转光环 2 */}
                <div
                  className="absolute rounded-full border border-purple-500/15 animate-spin"
                  style={{
                    width: 54, height: 54,
                    borderBottomColor: "rgba(94,92,230,0.45)",
                    animationDuration: "10s",
                    animationDirection: "reverse",
                  }}
                />
                {/* 旋转光环 3 */}
                <div
                  className="absolute rounded-full border border-cyan-500/10 animate-spin"
                  style={{
                    width: 64, height: 64,
                    borderLeftColor: "rgba(0,212,255,0.3)",
                    animationDuration: "15s",
                  }}
                />
                {/* Logo 主体 */}
                <div className="relative z-10">
                  <Logo size="sm" />
                  {/* 底部光晕 */}
                  <div
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-2 rounded-full blur-md"
                    style={{ background: "rgba(10,132,255,0.5)" }}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-xl font-semibold">Sentinel AI</span>
              <span className="text-[10px] text-white/40 tracking-wide">智能量化交易系统</span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center space-x-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary/15 text-primary border border-primary/20"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground border border-transparent"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive && "drop-shadow-[0_0_6px_rgba(10,132,255,0.8)]")} />
                <span>{item.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="border-t border-white/[0.06] p-4">
          <div className="flex items-center space-x-3 rounded-xl px-4 py-3 mb-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 border border-primary/20">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.nickname || "用户"}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-white/5 hover:text-foreground transition-all border border-transparent"
          >
            <LogOut className="h-5 w-5" />
            <span>退出登录</span>
          </button>
        </div>
      </div>
    </>
  );
}
