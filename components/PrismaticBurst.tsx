import React, { useEffect, useRef } from 'react';

interface PrismaticBurstProps {
  animationType?: 'rotate3d' | 'wave' | 'pulse' | 'spiral';
  intensity?: number;
  speed?: number;
  distort?: number;
  paused?: boolean;
  offset?: { x: number; y: number };
  hoverDampness?: number;
  rayCount?: number;
  mixBlendMode?: string;
  colors?: string[];
}

const PrismaticBurst: React.FC<PrismaticBurstProps> = ({
  animationType = 'rotate3d',
  intensity = 2.5,
  speed = 0.4,
  distort = 1.2,
  paused = false,
  offset = { x: 0, y: 0 },
  hoverDampness = 0.3,
  rayCount = 16,
  mixBlendMode = 'screen',
  colors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#84cc16']
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const timeRef = useRef<number>(0);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);

    const drawBurst = (timestamp: number) => {
      if (!ctx) return;

      timeRef.current = timestamp * speed * 0.001;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      ctx.globalCompositeOperation = mixBlendMode as GlobalCompositeOperation;

      const centerX = canvas.width / 2 + offset.x;
      const centerY = canvas.height / 2 + offset.y;

      // Draw rays from center
      for (let i = 0; i < rayCount; i++) {
        const angle = (i / rayCount) * Math.PI * 2;
        const radius = 100 + Math.sin(timeRef.current + angle * 2) * 50;
        
        let x = centerX + Math.cos(angle) * radius;
        let y = centerY + Math.sin(angle) * radius;

        // Apply animation effects
        switch (animationType) {
          case 'rotate3d':
            const rotation3d = Math.sin(timeRef.current + angle) * intensity;
            const parallaxX = (mouseRef.current.x - canvas.width / 2) * 0.02;
            const parallaxY = (mouseRef.current.y - canvas.height / 2) * 0.02;
            const mouseDistance = Math.sqrt(
              Math.pow(mouseRef.current.x - centerX, 2) + 
              Math.pow(mouseRef.current.y - centerY, 2)
            );
            const mouseInfluence = Math.max(0, 1 - mouseDistance / 300) * 0.5;
            x += Math.cos(angle + rotation3d) * (30 + mouseInfluence * 20) + parallaxX;
            y += Math.sin(angle + rotation3d) * (30 + mouseInfluence * 20) + parallaxY;
            break;
          case 'wave':
            const wave = Math.sin(timeRef.current * 2 + angle * 3) * intensity * 20;
            x += wave;
            y += Math.cos(timeRef.current + angle) * 10;
            break;
          case 'pulse':
            const pulse = Math.sin(timeRef.current * 3) * intensity * 15;
            x += pulse;
            y += pulse;
            break;
          case 'spiral':
            const spiral = timeRef.current * 2 + angle * 5;
            x += Math.cos(spiral) * intensity * 25;
            y += Math.sin(spiral) * intensity * 25;
            break;
        }

        // Create gradient
        const gradient = ctx.createLinearGradient(centerX, centerY, x, y);
        const colorIndex = Math.floor((i / rayCount) * colors.length);
        const color = colors[colorIndex];
        
        gradient.addColorStop(0, color + 'FF');
        gradient.addColorStop(0.3, color + 'CC');
        gradient.addColorStop(0.7, color + '66');
        gradient.addColorStop(1, color + '00');

        // Draw ray from center
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 4;
        ctx.stroke();

        // Add particles
        for (let j = 0; j < 3; j++) {
          const particleX = centerX + (x - centerX) * (j / 3);
          const particleY = centerY + (y - centerY) * (j / 3);
          
          ctx.beginPath();
          ctx.arc(particleX, particleY, 3, 0, Math.PI * 2);
          ctx.fillStyle = color + 'AA';
          ctx.fill();
        }
      }

      // Draw center glow
      const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 200);
      centerGradient.addColorStop(0, '#ffffff80');
      centerGradient.addColorStop(0.3, '#ffffff40');
      centerGradient.addColorStop(0.7, '#ffffff20');
      centerGradient.addColorStop(1, '#ffffff00');

      ctx.beginPath();
      ctx.arc(centerX, centerY, 200, 0, Math.PI * 2);
      ctx.fillStyle = centerGradient;
      ctx.fill();

      if (!paused) {
        animationRef.current = requestAnimationFrame(drawBurst);
      }
    };

    drawBurst(0);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [animationType, intensity, speed, distort, paused, offset, hoverDampness, rayCount, mixBlendMode, colors]);

  return (
    <canvas
      ref={canvasRef}
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'transparent',
        pointerEvents: 'none',
        zIndex: 1
      }}
    />
  );
};

export default PrismaticBurst;