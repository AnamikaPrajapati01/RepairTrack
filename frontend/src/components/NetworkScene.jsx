import { useEffect, useRef } from "react";

function seeded(seed) {
  let t = seed + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function buildNetwork(width, height) {
  const nodes = [];
  const count = Math.round(70 + (width / 1440) * 28);

  for (let i = 0; i < count; i += 1) {
    const r1 = seeded(i * 17 + 3);
    const r2 = seeded(i * 31 + 11);
    const r3 = seeded(i * 53 + 7);
    const r4 = seeded(i * 71 + 19);

    // Cluster toward lower-mid field, denser like the reference
    const x = width * (0.02 + r1 * 0.96);
    const band = r4 < 0.55 ? 0.22 + r2 * 0.45 : 0.48 + r2 * 0.48;
    const y = height * band;
    const radius = 1.4 + r3 * 2.2;
    const glow = 10 + r3 * 26;

    nodes.push({ x, y, radius, glow, pulse: r1 });
  }

  const hubs = [
    [0.14, 0.42, 36],
    [0.28, 0.58, 42],
    [0.42, 0.36, 48],
    [0.55, 0.52, 40],
    [0.68, 0.32, 46],
    [0.8, 0.48, 38],
    [0.9, 0.38, 34],
    [0.36, 0.72, 30],
    [0.62, 0.7, 32],
    [0.78, 0.66, 28],
  ];

  hubs.forEach(([hx, hy, glow], i) => {
    nodes.push({
      x: width * hx,
      y: height * hy,
      radius: 3.4,
      glow,
      pulse: seeded(i * 97),
    });
  });

  const links = [];
  const maxDist = Math.min(width, height) * 0.2;

  for (let i = 0; i < nodes.length; i += 1) {
    const distances = [];
    for (let j = 0; j < nodes.length; j += 1) {
      if (i === j) continue;
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const d = Math.hypot(dx, dy);
      if (d < maxDist) distances.push({ j, d });
    }
    distances.sort((a, b) => a.d - b.d);
    distances.slice(0, 4).forEach(({ j }) => {
      if (i < j) links.push([i, j]);
    });
  }

  return { nodes, links };
}

function NetworkScene() {
  const canvasRef = useRef(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    let network = { nodes: [], links: [] };
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      network = buildNetwork(width, height);
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);

      const wash = ctx.createRadialGradient(
        width * 0.5,
        height * 0.55,
        20,
        width * 0.5,
        height * 0.62,
        Math.max(width, height) * 0.55
      );
      wash.addColorStop(0, "rgba(147, 197, 253, 0.28)");
      wash.addColorStop(0.45, "rgba(191, 219, 254, 0.12)");
      wash.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      network.links.forEach(([a, b]) => {
        const n1 = network.nodes[a];
        const n2 = network.nodes[b];
        const alpha = 0.18 + (n1.glow + n2.glow) / 400;
        ctx.beginPath();
        ctx.moveTo(n1.x, n1.y);
        ctx.lineTo(n2.x, n2.y);
        ctx.strokeStyle = `rgba(59, 130, 246, ${Math.min(alpha, 0.34)})`;
        ctx.lineWidth = 1.05;
        ctx.stroke();
      });

      network.nodes.forEach((node) => {
        const pulse = 0.82 + Math.sin(time * 0.0015 + node.pulse * 9) * 0.18;

        const glow = ctx.createRadialGradient(
          node.x,
          node.y,
          0,
          node.x,
          node.y,
          node.glow * pulse
        );
        glow.addColorStop(0, "rgba(59, 130, 246, 0.5)");
        glow.addColorStop(0.28, "rgba(96, 165, 250, 0.22)");
        glow.addColorStop(1, "rgba(147, 197, 253, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.glow * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#2563eb";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(
          node.x,
          node.y,
          Math.max(0.7, node.radius * 0.32),
          0,
          Math.PI * 2
        );
        ctx.fillStyle = "#ffffff";
        ctx.fill();
      });

      frameRef.current = requestAnimationFrame(draw);
    };

    resize();
    frameRef.current = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="home-network-canvas" aria-hidden="true" />
  );
}

export default NetworkScene;
