"use client";

import { useEffect, useRef, memo } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulsePhase: number;
  pulseSpeed: number;
  color: string;
}

interface DataStream {
  x: number;
  y: number;
  speed: number;
  length: number;
  opacity: number;
  char: string;
}

const COLORS = [
  "rgba(10, 132, 255",   // blue
  "rgba(0, 212, 255",    // cyan
  "rgba(94, 92, 230",    // purple
];

/**
 * 系统内页轻量级动态背景
 * 保持与登录页神经网络风格一致，但更淡、更不显眼
 */
export const SystemBackground = memo(function SystemBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const stateRef = useRef<{ 
    particles: Particle[]; 
    dataStreams: DataStream[];
    scanY: number;
    showScan: boolean;
  }>({
    particles: [],
    dataStreams: [],
    scanY: 0,
    showScan: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      const w = canvas.width;
      const h = canvas.height;
      // 更少的粒子，更轻量
      const count = Math.min(Math.floor((w * h) / 60000), 15);

      stateRef.current.particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        radius: Math.random() * 1.5 + 0.8,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.01 + 0.005,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));

      stateRef.current.dataStreams = [];
    };

    let frame = 0;
    const draw = () => {
      const { particles, dataStreams } = stateRef.current;
      const w = canvas.width;
      const h = canvas.height;

      // Clear with slight fade for trail effect
      ctx.fillStyle = "rgba(0, 0, 0, 0.03)";
      ctx.fillRect(0, 0, w, h);
      ctx.clearRect(0, 0, w, h);

      // 角落微光 - 比登录页更淡
      const glowSpots = [
        { x: 0, y: 0, r: 400, color: "rgba(10,132,255,0.015)" },
        { x: w, y: h, r: 400, color: "rgba(94,92,230,0.015)" },
        { x: w, y: 0, r: 300, color: "rgba(0,212,255,0.01)" },
      ];
      glowSpots.forEach(({ x, y, r, color }) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });

      // 绘制粒子
      particles.forEach((p) => {
        // 更新位置
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        // 脉冲效果
        p.pulsePhase += p.pulseSpeed;
        const pulse = (Math.sin(p.pulsePhase) + 1) / 2;
        const currentR = p.radius * (1 + pulse * 0.4);
        const alpha = 0.2 + pulse * 0.3; // 比登录页更低的透明度

        // 外发光
        const glowR = currentR * 4;
        const glow = ctx.createRadialGradient(p.x, p.y, currentR, p.x, p.y, glowR);
        glow.addColorStop(0, `${p.color},${alpha * 0.2})`);
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        // 核心点
        ctx.fillStyle = `${p.color},${alpha * 0.6})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentR, 0, Math.PI * 2);
        ctx.fill();
      });

      // 数据流效果 - 模拟数据传输
      if (frame % 300 === 0 && Math.random() > 0.5) {
        const hexChars = "0123456789ABCDEF";
        dataStreams.push({
          x: Math.random() * w,
          y: -20,
          speed: Math.random() * 0.4 + 0.2,
          length: Math.random() * 30 + 10,
          opacity: Math.random() * 0.15 + 0.05,
          char: hexChars[Math.floor(Math.random() * hexChars.length)],
        });
      }

      // 绘制数据流
      for (let i = dataStreams.length - 1; i >= 0; i--) {
        const s = dataStreams[i];
        s.y += s.speed;
        s.opacity -= 0.0005;
        
        if (s.y > h || s.opacity <= 0) {
          dataStreams.splice(i, 1);
          continue;
        }

        ctx.font = "10px monospace";
        ctx.fillStyle = `rgba(0,212,255,${s.opacity})`;
        ctx.fillText(s.char, s.x, s.y);
      }

      // 周期性扫描线效果
      if (frame % 600 === 0) {
        stateRef.current.showScan = true;
        stateRef.current.scanY = 0;
      }

      if (stateRef.current.showScan) {
        stateRef.current.scanY += 2;
        if (stateRef.current.scanY > h) {
          stateRef.current.showScan = false;
        } else {
          const scanGrad = ctx.createLinearGradient(0, stateRef.current.scanY - 50, 0, stateRef.current.scanY + 50);
          scanGrad.addColorStop(0, "transparent");
          scanGrad.addColorStop(0.5, "rgba(10,132,255,0.03)");
          scanGrad.addColorStop(1, "transparent");
          ctx.fillStyle = scanGrad;
          ctx.fillRect(0, stateRef.current.scanY - 50, w, 100);
        }
      }

      frame++;
      animRef.current = requestAnimationFrame(draw);
    };

    resize();
    draw();

    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
});
