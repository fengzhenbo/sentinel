"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/ui/logo";
import { NeuralBackground } from "@/components/ui/neural-background";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await authApi.login(email, password);
      if (response.code === 200) {
        const { token, require2FA, user } = response.data;
        if (require2FA) {
          router.push(`/verify?email=${encodeURIComponent(email)}`);
        } else {
          setAuth(token, user);
          router.push("/dashboard");
        }
      } else {
        setError(response.message || "登录失败");
      }
    } catch (err: any) {
      setError(err.message || "登录失败，请检查您的账号和密码");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4 overflow-hidden bg-black">
      {/* 神经网络动态背景 */}
      <NeuralBackground />

      {/* 中心光晕 */}
      <div
        className="fixed inset-0 pointer-events-none animate-glow-breathe"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(10,132,255,0.07) 0%, transparent 70%)",
          zIndex: 1,
        }}
      />

      {/* 角落装饰光效 */}
      <div
        className="fixed top-0 left-0 w-96 h-96 pointer-events-none animate-glow-breathe"
        style={{
          background: "radial-gradient(circle at 0% 0%, rgba(94,92,230,0.12) 0%, transparent 70%)",
          zIndex: 1,
          "--delay": "1.5s",
        } as React.CSSProperties}
      />
      <div
        className="fixed bottom-0 right-0 w-96 h-96 pointer-events-none animate-glow-breathe"
        style={{
          background: "radial-gradient(circle at 100% 100%, rgba(0,212,255,0.10) 0%, transparent 70%)",
          zIndex: 1,
          "--delay": "3s",
        } as React.CSSProperties}
      />

      {/* 主内容区 */}
      <div className="relative w-full max-w-md space-y-8" style={{ zIndex: 10 }}>

        {/* Logo 区域 - 进入动画 */}
        <div
          className="flex flex-col items-center space-y-4 animate-logo-enter"
          style={{ animationDelay: "0.1s" }}
        >
          {/* Logo with float animation */}
          <div
            className="animate-float"
            style={{ "--duration": "5s", "--delay": "0s" } as React.CSSProperties}
          >
            {/* 外层光环 */}
            <div className="relative flex items-center justify-center">
              {/* 旋转光环 1 */}
              <div
                className="absolute rounded-full border border-blue-500/20 animate-spin"
                style={{
                  width: 100,
                  height: 100,
                  borderTopColor: "rgba(10,132,255,0.5)",
                  animationDuration: "6s",
                }}
              />
              {/* 旋转光环 2 */}
              <div
                className="absolute rounded-full border border-purple-500/15 animate-spin"
                style={{
                  width: 120,
                  height: 120,
                  borderBottomColor: "rgba(94,92,230,0.4)",
                  animationDuration: "10s",
                  animationDirection: "reverse",
                }}
              />
              {/* 旋转光环 3 */}
              <div
                className="absolute rounded-full border border-cyan-500/10 animate-spin"
                style={{
                  width: 140,
                  height: 140,
                  borderLeftColor: "rgba(0,212,255,0.3)",
                  animationDuration: "15s",
                }}
              />
              {/* Logo 主体 */}
              <div className="relative">
                <Logo size="lg" />
                {/* Logo 底部光晕 */}
                <div
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-16 h-3 rounded-full blur-md"
                  style={{ background: "rgba(10,132,255,0.4)" }}
                />
              </div>
            </div>
          </div>

          {/* 标题文字 */}
          <div className="text-center space-y-1">
            <h1
              className="text-3xl font-semibold tracking-tight"
              style={{
                background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.85) 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Sentinel AI
            </h1>
            <p className="text-muted-foreground text-sm tracking-widest uppercase">
              智能量化交易系统
            </p>
          </div>
        </div>

        {/* 登录卡片 */}
        <div
          className="animate-slide-up-fade"
          style={{ "--delay": "0.2s" } as React.CSSProperties}
        >
          {/* 卡片外层发光边框 */}
          <div
            className="relative rounded-2xl p-[1px]"
            style={{
              background: "linear-gradient(135deg, rgba(10,132,255,0.3) 0%, rgba(94,92,230,0.2) 50%, rgba(0,212,255,0.15) 100%)",
            }}
          >
            {/* 卡片主体 */}
            <div
              className="relative rounded-2xl overflow-hidden"
              style={{
                background: "rgba(10,10,10,0.85)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
              }}
            >
              {/* 卡片内部顶部光效 */}
              <div
                className="absolute top-0 left-0 right-0 h-px"
                style={{
                  background: "linear-gradient(90deg, transparent, rgba(10,132,255,0.5), rgba(0,212,255,0.4), transparent)",
                }}
              />

              {/* 卡片内容 */}
              <div className="p-8">
                {/* 卡片标题 */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className="w-1 h-5 rounded-full"
                      style={{ background: "rgba(10,132,255,0.9)" }}
                    />
                    <h2 className="text-xl font-semibold">登入授权</h2>
                  </div>
                  <p className="text-muted-foreground text-sm ml-3">输入您的账号信息以访问系统</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* 错误提示 */}
                  {error && (
                    <div
                      className="rounded-xl p-3 text-sm border animate-slide-up-fade"
                      style={{
                        "--delay": "0s",
                        background: "rgba(255,59,48,0.08)",
                        borderColor: "rgba(255,59,48,0.2)",
                        color: "rgb(255,99,99)",
                      } as React.CSSProperties}
                    >
                      提示：{error}
                    </div>
                  )}

                  {/* 账号输入框 */}
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs text-muted-foreground uppercase tracking-widest">
                      账号
                    </Label>
                    <div
                      className="relative group input-glow rounded-xl transition-all duration-300"
                    >
                      <Mail
                        className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-200"
                        style={{ color: email ? "rgba(10,132,255,0.8)" : "rgba(255,255,255,0.3)" }}
                      />
                      <Input
                        id="email"
                        type="email"
                        placeholder="请输入邮箱账号"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 bg-transparent border-white/10 hover:border-white/20 focus:border-blue-500/50 focus:bg-white/5 text-white placeholder:text-white/25"
                        required
                      />
                    </div>
                  </div>

                  {/* 密码输入框 */}
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-xs text-muted-foreground uppercase tracking-widest">
                      密码
                    </Label>
                    <div className="relative input-glow rounded-xl transition-all duration-300">
                      <Lock
                        className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-200"
                        style={{ color: password ? "rgba(10,132,255,0.8)" : "rgba(255,255,255,0.3)" }}
                      />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="请输入密码"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 pr-10 bg-transparent border-white/10 hover:border-white/20 focus:border-blue-500/50 focus:bg-white/5 text-white placeholder:text-white/25"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-200 hover:text-white"
                        style={{ color: "rgba(255,255,255,0.3)" }}
                      >
                        {showPassword
                          ? <EyeOff className="h-4 w-4" />
                          : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* 忘记密码 */}
                  <div className="flex justify-end">
                    <Link
                      href="/forgot-password"
                      className="text-xs transition-colors duration-200 hover:text-white"
                      style={{ color: "rgba(10,132,255,0.7)" }}
                    >
                      忘记密码？
                    </Link>
                  </div>

                  {/* 登录按钮 */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="relative w-full h-11 rounded-xl font-medium text-sm text-white overflow-hidden transition-all duration-300 group disabled:opacity-60"
                    style={{
                      background: loading
                        ? "rgba(10,132,255,0.6)"
                        : "rgba(10,132,255,0.9)",
                    }}
                  >
                    {/* 按钮内部光效 */}
                    <span
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{
                        background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 100%)",
                      }}
                    />
                    {/* 按钮顶部高光线 */}
                    <span
                      className="absolute top-0 left-4 right-4 h-px"
                      style={{ background: "rgba(255,255,255,0.3)" }}
                    />

                    {loading ? (
                      <span className="relative flex items-center justify-center gap-2">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        验证中...
                      </span>
                    ) : (
                      <span className="relative flex items-center justify-center gap-2">
                        登入授权
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </span>
                    )}
                  </button>
                </form>
              </div>

              {/* 卡片底部光效 */}
              <div
                className="h-px w-full"
                style={{
                  background: "linear-gradient(90deg, transparent, rgba(94,92,230,0.3), transparent)",
                }}
              />
            </div>
          </div>
        </div>

        {/* 注册入口 */}
        <p
          className="text-center text-sm animate-slide-up-fade"
          style={{
            color: "rgba(255,255,255,0.35)",
            "--delay": "0.45s",
          } as React.CSSProperties}
        >
          还没有账户？{" "}
          <Link
            href="/register"
            className="transition-colors duration-200 hover:text-white"
            style={{ color: "rgba(10,132,255,0.7)" }}
          >
            申请注册账户
          </Link>
        </p>

        {/* 底部装饰文字 */}
        <p
          className="text-center text-xs animate-slide-up-fade"
          style={{
            color: "rgba(255,255,255,0.12)",
            "--delay": "0.6s",
            letterSpacing: "0.2em",
          } as React.CSSProperties}
        >
          SENTINEL AI · INTELLIGENT QUANTITATIVE TRADING
        </p>
      </div>
    </div>
  );
}
