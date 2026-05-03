/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Volume2, VolumeX } from 'lucide-react';

// --- Utils ---
const GOOGLE_COLORS = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];

// --- Components ---

const ParticleBackground: React.FC<{ active: boolean; intensity: number }> = ({ active, intensity }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];

    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      color: string;
      alpha: number;

      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.size = Math.random() * 2 + 1;
        this.speedX = (Math.random() - 0.5) * 1.5;
        this.speedY = (Math.random() - 0.5) * 1.5;
        this.color = GOOGLE_COLORS[Math.floor(Math.random() * GOOGLE_COLORS.length)];
        this.alpha = Math.random() * 0.5 + 0.1;
      }

      update() {
        this.x += this.speedX * intensity;
        this.y += this.speedY * intensity;

        const dx = mouse.current.x - this.x;
        const dy = mouse.current.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 200) {
          this.x += dx * 0.01;
          this.y += dy * 0.01;
        }

        if (this.x > canvas!.width) this.x = 0;
        else if (this.x < 0) this.x = canvas!.width;
        if (this.y > canvas!.height) this.y = 0;
        else if (this.y < 0) this.y = canvas!.height;
      }

      draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.alpha;
        ctx.fill();
      }
    }

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = [];
      const particleCount = Math.floor((window.innerWidth * window.innerHeight) / 10000) * 10;
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      init();
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
    };

    init();
    if (active) animate();
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [intensity, active]);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
};

const NumberScene: React.FC<{ number: number; color: string }> = ({ number, color }) => {
  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0, rotateY: -90, filter: 'blur(20px)' }}
      animate={{ scale: 1, opacity: 1, rotateY: 0, filter: 'blur(0px)' }}
      exit={{ scale: 1.5, opacity: 0, rotateY: 90, filter: 'blur(20px)' }}
      transition={{ 
        duration: 1.4, 
        ease: [0.16, 1, 0.3, 1],
        opacity: { duration: 0.6 }
      }}
      className="absolute inset-0 flex items-center justify-center select-none"
    >
      <div className="relative flex items-center justify-center">
        {/* Decorative Geometric Rings */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute w-[80vw] h-[80vw] md:w-[600px] md:h-[600px] border border-white/5 rounded-full" 
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute w-[70vw] h-[70vw] md:w-[500px] md:h-[500px] border border-white/10 rounded-full" 
        />

        {/* Orbital Metadata */}
        <div className="absolute w-[90vw] h-[90vw] md:w-[700px] md:h-[700px] flex items-center justify-center pointer-events-none">
          <div className="absolute top-0 flex flex-col items-center">
             <div className="w-[1px] h-20 bg-gradient-to-b from-white/40 to-transparent"></div>
             <motion.span 
               animate={{ opacity: [0.3, 0.6, 0.3] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="text-[10px] md:text-[11px] tracking-[0.4em] font-mono text-white/60 mt-4"
             >
               PHASE_TRANSITION_{number}
             </motion.span>
          </div>
        </div>

        {/* The Number - Constructed Style */}
        <div className="relative z-10">
          <div 
            className="text-[35vw] md:text-[320px] font-black leading-none tracking-tighter mix-blend-screen opacity-20 blur-sm absolute inset-0 select-none" 
            style={{ transform: 'translate(-10px, 5px)', color }}
          >
            {number}
          </div>
          <div 
            className="text-[35vw] md:text-[320px] font-black leading-none tracking-tighter relative bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-blue-500 overflow-visible"
            style={{ 
              WebkitTextFillColor: 'transparent',
              backgroundImage: `linear-gradient(to bottom, #fff, #fff, ${color})`
            }}
          >
            {number}
            
            {/* Particle Accents within the number area */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none scale-150">
              <div className="absolute top-1/4 left-1/2 w-2 h-2 bg-yellow-400 shadow-[0_0_10px_#fbbf24]"></div>
              <div className="absolute bottom-1/3 left-1/4 w-1 h-1 bg-red-400 shadow-[0_0_8px_#f87171]"></div>
            </div>
          </div>
        </div>

        {/* Floating Geometric Fragments */}
        <motion.div 
          animate={{ y: [-10, 10, -10], rotate: [45, 55, 45] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-12 -left-12 w-8 h-8 border-2 border-blue-400 rotate-45 hidden md:block" 
        />
        <motion.div 
          animate={{ height: [80, 120, 80], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute bottom-12 -right-16 w-1 md:w-4 bg-gradient-to-b from-purple-500 to-transparent opacity-50 hidden md:block" 
        />

        {/* Fragment Decorations from original */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0, 0.8, 0], 
              scale: [0, 1.2, 0],
              x: (Math.random() - 0.5) * 600,
              y: (Math.random() - 0.5) * 600,
              rotate: Math.random() * 720
            }}
            transition={{ 
              duration: 2, 
              repeat: Infinity, 
              delay: i * 0.15,
              ease: "easeInOut"
            }}
            className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full blur-[1px]"
            style={{ 
              backgroundColor: GOOGLE_COLORS[i % 4],
              boxShadow: `0 0 15px ${GOOGLE_COLORS[i % 4]}88`
            }}
          />
        ))}
      </div>
    </motion.div>
  );
};

const RevealScene: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 flex flex-col items-center justify-center z-[100] overflow-hidden bg-black"
    >
      {/* Background Explosion */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 20 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute w-10 h-10 rounded-full bg-white blur-3xl opacity-10"
      />

      <div className="relative flex flex-col items-center z-10">
        {/* Logo Animation */}
        <motion.div
          initial={{ y: 50, opacity: 0, scale: 0.8 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5, ease: "backOut" }}
          className="flex items-center gap-4 md:gap-8 mb-8"
        >
          <div className="flex gap-2">
            {['G', 'o', 'o', 'g', 'l', 'e'].map((letter, i) => (
              <motion.span
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8 + i * 0.1 }}
                className="text-4xl md:text-8xl font-display font-medium tracking-tight"
                style={{ color: GOOGLE_COLORS[i % 4] }}
              >
                {letter}
              </motion.span>
            ))}
          </div>
          <motion.div
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 1.5 }}
            className="text-4xl md:text-8xl font-display font-black text-white px-4 md:px-8 border-l-4 border-white/20"
          >
            I/O
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2, duration: 1 }}
          className="text-6xl md:text-9xl font-display font-black text-blue-500 tracking-tighter"
        >
          2026
        </motion.div>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [stage, setStage] = useState<'idle' | 'countdown' | 'reveal'>('idle');
  const [count, setCount] = useState(10);
  const [isMuted, setIsMuted] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize audio
    audioRef.current = new Audio('https://cdn.pixabay.com/audio/2022/03/10/audio_c8c8a7351b.mp3');
    audioRef.current.loop = true;
    
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handleStart = () => {
    setStage('countdown');
    if (audioRef.current && !isMuted) {
      audioRef.current.play().catch(e => console.log('Audio playback failed:', e));
    }
  };

  useEffect(() => {
    if (stage === 'countdown') {
      const timer = setInterval(() => {
        setCount(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setTimeout(() => {
              setStage('reveal');
              if (audioRef.current) {
                // Change music or add an impact sound at reveal
                audioRef.current.src = 'https://cdn.pixabay.com/audio/2022/03/15/audio_82413a776c.mp3';
                audioRef.current.loop = false;
                audioRef.current.play();
              }
            }, 1500);
            return 1;
          }
          return prev - 1;
        });
      }, 2000);
      return () => clearInterval(timer);
    }
  }, [stage]);

  const currentColor = useMemo(() => GOOGLE_COLORS[count % 4], [count]);

  return (
    <div 
      className="relative w-full h-screen bg-black overflow-hidden text-white"
      onMouseMove={(e) => setMousePos({ x: (e.clientX / window.innerWidth - 0.5) * 2, y: (e.clientY / window.innerHeight - 0.5) * 2 })}
    >
      <ParticleBackground active={stage !== 'idle'} intensity={stage === 'countdown' ? 2 : 0.5} />

      {/* Control Layer */}
      <div className="absolute top-8 right-8 z-[110] flex gap-4 pointer-events-auto">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="p-3 rounded-full glass-morphism hover:bg-white/10 transition-all active:scale-95"
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {stage === 'idle' && (
          <motion.div 
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6 z-50 pointer-events-none"
          >
            <div className="relative text-center pointer-events-auto">
              {/* Google I/O Logo Animation */}
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="flex items-center justify-center gap-4 md:gap-8 mb-16"
              >
                <div className="flex gap-1 md:gap-2">
                  {['G', 'o', 'o', 'g', 'l', 'e'].map((letter, i) => (
                    <motion.span
                      key={i}
                      className="text-5xl md:text-9xl font-display font-medium tracking-tight"
                      style={{ color: GOOGLE_COLORS[i % 4] }}
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 4, repeat: Infinity, delay: i * 0.2, ease: "easeInOut" }}
                    >
                      {letter}
                    </motion.span>
                  ))}
                </div>
                <div className="text-5xl md:text-9xl font-display font-black text-white px-4 md:px-8 border-l-4 border-white/20">
                  I/O
                </div>
              </motion.div>

              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,1)", color: "#000" }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStart}
                className="px-12 py-5 rounded-full border border-white/20 bg-transparent text-white font-bold text-xs tracking-[0.4em] uppercase transition-all duration-500 hover:shadow-[0_0_60px_rgba(255,255,255,0.1)] flex items-center gap-4 mx-auto"
              >
                <Play className="w-4 h-4 fill-current" />
                Begin Animation
              </motion.button>
            </div>
          </motion.div>
        )}

        {stage === 'countdown' && (
          <motion.div 
            key="countdown"
            className="absolute inset-0 pointer-events-none"
            style={{ 
              rotateX: mousePos.y * 5,
              rotateY: mousePos.x * 5,
              perspective: '1500px'
            }}
          >
            <AnimatePresence mode="wait">
              <NumberScene key={count} number={count} color={currentColor} />
            </AnimatePresence>
            
            {/* Cinematic Vignette Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]"></div>
          </motion.div>
        )}

        {stage === 'reveal' && (
          <RevealScene key="reveal" />
        )}
      </AnimatePresence>
    </div>
  );
}
