"use client";

import { useEffect, useRef, memo } from "react";

interface Node {
  x: number; y: number;
  vx: number; vy: number;
  radius: number;
  pulsePhase: number;
  pulseSpeed: number;
  color: string;
}

interface Connection {
  from: number; to: number;
  progress: number; speed: number;
  opacity: number; active: boolean;
}

const COLORS = [
  "rgba(10, 132, 255",
  "rgba(0, 212, 255",
  "rgba(94, 92, 230",
];

/**
 * 内页动效背景组件
 * 与登录页 NeuralBackground 风格一致，但更克制（节点更少、速度更慢、更暗）
 * 不影响内容区阅读体验
 */
export const InnerBackground = memo(function InnerBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>(0);
  const stateRef  = useRef<{ nodes: Node[]; connections: Connection[]; particles: any[] }>({
    nodes: [], connections: [], particles: [],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
      init();
    };

    const init = () => {
      const w = canvas.width, h = canvas.height;
      // 内页节点数量减半，动效更克制
      const count = Math.min(Math.floor((w * h) / 55000), 18);

      stateRef.current.nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.15,   // 移动更慢
        vy: (Math.random() - 0.5) * 0.15,
        radius: Math.random() * 1.8 + 1,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.015 + 0.008,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));

      stateRef.current.connections = [];
      stateRef.current.particles   = [];
      buildConnections();
    };

    const buildConnections = () => {
      const { nodes } = stateRef.current;
      const maxDist = Math.min(canvas.width, canvas.height) * 0.32;
      stateRef.current.connections = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            stateRef.current.connections.push({
              from: i, to: j,
              progress: Math.random(),
              speed: Math.random() * 0.002 + 0.0008,  // 数据包更慢
              opacity: (1 - dist / maxDist) * 0.7,
              active: Math.random() > 0.6,
            });
          }
        }
      }
    };

    let frame = 0;
    const draw = () => {
      const { nodes, connections, particles } = stateRef.current;
      const w = canvas.width, h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // 角落环境光晕（更暗）
      const ambients = [
        { x: w * 0.05, y: h * 0.1,  r: 350, c: "rgba(10,132,255,0.04)"  },
        { x: w * 0.95, y: h * 0.9,  r: 380, c: "rgba(94,92,230,0.035)"  },
        { x: w * 0.5,  y: h * 0.0,  r: 250, c: "rgba(0,212,255,0.025)"  },
        { x: w * 0.85, y: h * 0.25, r: 200, c: "rgba(10,132,255,0.025)" },
      ];
      ambients.forEach(({ x, y, r, c }) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, c);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });

      // 连线 & 数据包
      connections.forEach((conn) => {
        const a = nodes[conn.from], b = nodes[conn.to];
        const lineAlpha = conn.opacity * 0.18;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(10,132,255,${lineAlpha})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();

        if (conn.active) {
          conn.progress += conn.speed;
          if (conn.progress > 1) {
            conn.progress = 0;
            conn.active = Math.random() > 0.35;
          }
          const px = a.x + (b.x - a.x) * conn.progress;
          const py = a.y + (b.y - a.y) * conn.progress;

          const glow = ctx.createRadialGradient(px, py, 0, px, py, 4);
          glow.addColorStop(0, "rgba(0,212,255,0.8)");
          glow.addColorStop(1, "transparent");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px, py, 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255,255,255,0.9)";
          ctx.beginPath();
          ctx.arc(px, py, 1.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (frame % 150 === 0 && Math.random() > 0.75) {
          conn.active = true;
          conn.progress = 0;
        }
      });

      // 节点
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < -20) node.x = w + 20;
        if (node.x > w + 20) node.x = -20;
        if (node.y < -20) node.y = h + 20;
        if (node.y > h + 20) node.y = -20;

        node.pulsePhase += node.pulseSpeed;
        const pulse = (Math.sin(node.pulsePhase) + 1) / 2;
        const r = node.radius * (1 + pulse * 0.5);
        const alpha = 0.3 + pulse * 0.5;

        const ringR = r * 4;
        const ring = ctx.createRadialGradient(node.x, node.y, r, node.x, node.y, ringR);
        ring.addColorStop(0, `${node.color},${alpha * 0.3})`);
        ring.addColorStop(1, "transparent");
        ctx.fillStyle = ring;
        ctx.beginPath();
        ctx.arc(node.x, node.y, ringR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `${node.color},${alpha})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255,255,255,${alpha * 0.6})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 0.4, 0, Math.PI * 2);
        ctx.fill();
      });

      // 十六进制数字雨（极少）
      if (frame % 300 === 0) {
        const hexChars = "0123456789ABCDEF";
        for (let i = 0; i < 2; i++) {
          particles.push({
            x: Math.random() * w,
            y: -20,
            char: hexChars[Math.floor(Math.random() * hexChars.length)],
            speed: Math.random() * 0.6 + 0.2,
            opacity: Math.random() * 0.2 + 0.07,
            size: Math.random() * 5 + 8,
          });
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.y += p.speed;
        p.opacity -= 0.0005;
        if (p.y > h || p.opacity <= 0) { particles.splice(i, 1); continue; }
        ctx.font = `${p.size}px monospace`;
        ctx.fillStyle = `rgba(0,212,255,${p.opacity})`;
        ctx.fillText(p.char, p.x, p.y);
      }

      // 稀有扫描线
      if (frame % 600 === 0) {
        particles.push({ type: "scan", y: 0, speed: 1.0, opacity: 0.25 });
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (p.type !== "scan") continue;
        p.y += p.speed;
        if (p.y > h) { particles.splice(i, 1); continue; }
        const sg = ctx.createLinearGradient(0, p.y - 2, 0, p.y + 2);
        sg.addColorStop(0, "transparent");
        sg.addColorStop(0.5, `rgba(0,212,255,${p.opacity})`);
        sg.addColorStop(1, "transparent");
        ctx.fillStyle = sg;
        ctx.fillRect(0, p.y - 2, w, 4);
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
