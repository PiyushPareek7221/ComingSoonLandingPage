"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Head from "next/head";
import Image from "next/image";
import { motion } from "framer-motion";
import * as THREE from "three";

function useNebula() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      1000
    );
    camera.position.z = 15;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.max(window.devicePixelRatio || 1, 1));

    try {
      renderer.outputColorSpace = (THREE as any).SRGBColorSpace || renderer.outputColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
    } catch (e) {}

    container.appendChild(renderer.domElement);

    const particleCanvas = document.createElement("canvas");
    particleCanvas.width = 64;
    particleCanvas.height = 64;
    const pctx = particleCanvas.getContext("2d")!;
    const gradient = pctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "white");
    gradient.addColorStop(0.2, "#ff6ec7");
    gradient.addColorStop(0.4, "#8c4fff");
    gradient.addColorStop(0.6, "#4ef0ff");
    gradient.addColorStop(1, "transparent");
    pctx.fillStyle = gradient;
    pctx.fillRect(0, 0, 64, 64);
    const particleTexture = new THREE.CanvasTexture(particleCanvas);

    const particleCount = 1500;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorPalette = [
      new THREE.Color("#ff6ec7"),
      new THREE.Color("#8c4fff"),
      new THREE.Color("#4ef0ff"),
      new THREE.Color("#ff9d4e"),
      new THREE.Color("#ffffff"),
    ];

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;

      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const particles = new THREE.BufferGeometry();
    particles.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particles.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.15,
      map: particleTexture,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      depthWrite: false,
    });

    const particleSystem = new THREE.Points(particles, particleMaterial);
    scene.add(particleSystem);

    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;
    let running = true;
    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / container.clientWidth) * 2 - 1;
      mouseY = -(e.clientY / container.clientHeight) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove);

    const animate = () => {
      if (!running) return;

      currentX += (mouseX - currentX) * 0.05;
      currentY += (mouseY - currentY) * 0.05;

      particleSystem.rotation.x = currentY * 0.3;
      particleSystem.rotation.y = currentX * 0.3;
      particleSystem.rotation.z += 0.001;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(rafId);
      } else {
        if (!running) {
          running = true;
          rafId = requestAnimationFrame(animate);
        }
      }
    };

    rafId = requestAnimationFrame(animate);
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      try {
        container.removeChild(renderer.domElement);
      } catch (e) {}
      particles.dispose();
      particleMaterial.dispose();
      particleTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return containerRef;
}

export default function ComingSoonPage() {
  const threeRef = useNebula();
  const [submitted, setSubmitted] = useState(false);

  const fadeUp = { hidden: { opacity: 0, y: 30, scale: 0.98 }, visible: { opacity: 1, y: 0, scale: 1 } };
  const staggerChildren = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } };

  const onSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  }, []);

  return (
    <>
      <Head>
        <title>Coming Soon | Albet Technologies</title>
        <meta name="description" content="Be the first to experience the future of intelligence." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="relative min-h-screen flex flex-col bg-black text-white overflow-hidden">

        <div ref={threeRef} className="absolute inset-0 z-10" aria-hidden />

        <header className="relative z-30 flex flex-wrap items-center justify-between gap-4 px-5 sm:px-8 md:px-12 py-4 md:py-6 w-full">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Logo" width={48} height={48} className="sm:w-12 sm:h-12" />
            <span className="text-pink-400 font-semibold tracking-widest text-sm sm:text-base md:text-lg">
              Albet Tech
            </span>
          </div>

          <nav className="hidden md:flex gap-6 text-sm text-gray-300">
            <a href="#" className="hover:text-pink-400 transition-colors">About</a>
            <a href="#" className="hover:text-pink-400 transition-colors">Contact</a>
            <a href="#" className="hover:text-pink-400 transition-colors">Careers</a>
          </nav>

          <div className="md:hidden text-sm text-gray-300">Menu</div>
        </header>

        <main className="relative z-30 flex flex-1 flex-col items-center justify-center text-center px-6 sm:px-10 md:px-16 py-12 md:py-24">
          <motion.div initial="hidden" animate="visible" variants={staggerChildren} className="space-y-6 max-w-3xl w-full">
            <motion.h1
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-2 bg-gradient-to-r from-pink-400 via-purple-500 to-cyan-500 bg-clip-text text-transparent drop-shadow-md"
              variants={fadeUp}
              transition={{ duration: 0.9 }}
            >
              The Future of Intelligence is Coming
            </motion.h1>

            <motion.p className="text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed" variants={fadeUp} transition={{ duration: 1.1 }}>
              We’re building intelligent systems that learn, connect, and evolve — redefining how the world thinks. Be the first to experience it.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3 }}>
              {submitted ? (
                <motion.p className="text-green-400 font-semibold" aria-live="polite" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  You’ll be notified when we launch 🚀
                </motion.p>
              ) : (
                <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3 justify-center mt-4 items-center">
                  <input
                    type="email"
                    required
                    aria-label="Email address"
                    placeholder="Enter your email"
                    className="px-4 py-2 rounded-md w-full sm:w-72 md:w-96 bg-white text-black placeholder-gray-600 focus:outline-none shadow-inner text-sm sm:text-base"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-md bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 font-semibold shadow-lg hover:opacity-90 transition text-sm sm:text-base"
                  >
                    Notify Me
                  </button>
                </form>
              )}
            </motion.div>

            <motion.div className="mt-6 text-sm text-gray-400" variants={fadeUp} transition={{ duration: 1.4 }}>
              <p className="max-w-xl mx-auto">Join our waitlist to get early access, updates, and behind-the-scenes peeks.</p>
            </motion.div>
          </motion.div>
        </main>

        <footer className="relative z-30 flex flex-col md:flex-row justify-between items-center px-6 sm:px-10 md:px-12 py-5 md:py-6 text-xs sm:text-sm text-gray-400 gap-3 md:gap-0">
          <p>© {new Date().getFullYear()} Albet Technologies</p>
          <div className="flex gap-4 flex-wrap justify-center">
            <a href="#" className="hover:text-pink-400 transition-colors">Twitter</a>
            <a href="#" className="hover:text-pink-400 transition-colors">LinkedIn</a>
            <a href="#" className="hover:text-pink-400 transition-colors">GitHub</a>
          </div>
        </footer>
      </div>
    </>
  );
}
