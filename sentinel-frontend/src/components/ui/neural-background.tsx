"use client";

import { useEffect, useRef, memo } from "react";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulsePhase: number;
  pulseSpeed: number;
  color: string;
}

interface Connection {
  from: number;
  to: number;
  progress: number;
  speed: number;
  opacity: number;
  active: boolean;
}

const COLORS = [
  "rgba(10, 132, 255",   // blue
  "rgba(0, 212, 255",    // cyan
  "rgba(94, 92, 230",    // purple
];

export const NeuralBackground = memo(function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const stateRef = useRef<{ nodes: Node[]; connections: Connection[]; dataParticles: any[] }>({
    nodes: [],
    connections: [],
    dataParticles: [],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initNodes();
    };

    const initNodes = () => {
      const w = canvas.width;
      const h = canvas.height;
      const count = Math.min(Math.floor((w * h) / 28000), 30);

      stateRef.current.nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        radius: Math.random() * 2 + 1.5,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.02 + 0.01,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));

      stateRef.current.connections = [];
      stateRef.current.dataParticles = [];
      buildConnections();
    };

    const buildConnections = () => {
      const { nodes } = stateRef.current;
      const maxDist = Math.min(canvas.width, canvas.height) * 0.28;

      stateRef.current.connections = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            stateRef.current.connections.push({
              from: i,
              to: j,
              progress: Math.random(),
              speed: Math.random() * 0.003 + 0.001,
              opacity: 1 - dist / maxDist,
              active: Math.random() > 0.5,
            });
          }
        }
      }
    };

    let frame = 0;
    const draw = () => {
      const { nodes, connections, dataParticles } = stateRef.current;
      const w = canvas.width;
      const h = canvas.height;

      // Clear
      ctx.clearRect(0, 0, w, h);

      // Background vignette
      const vignette = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,0.6)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      // Ambient glow spots
      const spots = [
        { x: w * 0.15, y: h * 0.3, r: 280, color: "rgba(10,132,255,0.04)" },
        { x: w * 0.85, y: h * 0.7, r: 300, color: "rgba(94,92,230,0.04)" },
        { x: w * 0.5,  y: h * 0.15, r: 200, color: "rgba(0,212,255,0.03)" },
      ];
      spots.forEach(({ x, y, r, color }) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });

      // Update & draw connections
      connections.forEach((conn) => {
        const a = nodes[conn.from];
        const b = nodes[conn.to];
        const lineOpacity = conn.opacity * 0.25;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(10,132,255,${lineOpacity})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();

        // Data packet animation on connection
        if (conn.active) {
          conn.progress += conn.speed;
          if (conn.progress > 1) {
            conn.progress = 0;
            conn.active = Math.random() > 0.3;
          }
          const px = a.x + (b.x - a.x) * conn.progress;
          const py = a.y + (b.y - a.y) * conn.progress;
          const packetGlow = ctx.createRadialGradient(px, py, 0, px, py, 5);
          packetGlow.addColorStop(0, `rgba(0,212,255,0.9)`);
          packetGlow.addColorStop(1, "transparent");
          ctx.fillStyle = packetGlow;
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255,255,255,0.95)";
          ctx.beginPath();
          ctx.arc(px, py, 1.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (frame % 120 === 0 && Math.random() > 0.7) {
          conn.active = true;
          conn.progress = 0;
        }
      });

      // Update & draw nodes
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < -20) node.x = w + 20;
        if (node.x > w + 20) node.x = -20;
        if (node.y < -20) node.y = h + 20;
        if (node.y > h + 20) node.y = -20;

        node.pulsePhase += node.pulseSpeed;
        const pulse = (Math.sin(node.pulsePhase) + 1) / 2;
        const currentR = node.radius * (1 + pulse * 0.6);
        const alpha = 0.4 + pulse * 0.6;

        // Outer glow ring
        const ringR = currentR * 3.5;
        const ringGlow = ctx.createRadialGradient(node.x, node.y, currentR, node.x, node.y, ringR);
        ringGlow.addColorStop(0, `${node.color},${alpha * 0.4})`);
        ringGlow.addColorStop(1, "transparent");
        ctx.fillStyle = ringGlow;
        ctx.beginPath();
        ctx.arc(node.x, node.y, ringR, 0, Math.PI * 2);
        ctx.fill();

        // Core dot
        ctx.fillStyle = `${node.color},${alpha})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, currentR, 0, Math.PI * 2);
        ctx.fill();

        // White center
        ctx.fillStyle = `rgba(255,255,255,${alpha * 0.7})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, currentR * 0.4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Hex data rain (subtle)
      if (frame % 180 === 0) {
        const hexChars = "0123456789ABCDEF";
        for (let i = 0; i < 3; i++) {
          dataParticles.push({
            x: Math.random() * w,
            y: -20,
            char: hexChars[Math.floor(Math.random() * hexChars.length)],
            speed: Math.random() * 0.8 + 0.3,
            opacity: Math.random() * 0.3 + 0.1,
            size: Math.random() * 6 + 8,
          });
        }
      }

      for (let i = dataParticles.length - 1; i >= 0; i--) {
        const p = dataParticles[i];
        p.y += p.speed;
        p.opacity -= 0.0008;
        if (p.y > h || p.opacity <= 0) {
          dataParticles.splice(i, 1);
          continue;
        }
        ctx.font = `${p.size}px monospace`;
        ctx.fillStyle = `rgba(0,212,255,${p.opacity})`;
        ctx.fillText(p.char, p.x, p.y);
      }

      // Scan line (rare)
      if (frame % 400 === 0) {
        stateRef.current.dataParticles.push({
          type: "scan",
          y: 0,
          speed: 1.2,
          opacity: 0.4,
        });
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
