import React, { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'motion/react'
import { Sparkles, Shield, Zap, Building2, TrendingUp, Lock, Users, ArrowRight, CheckCircle2 } from 'lucide-react'

interface LandingPageProps {
  onGetStarted: () => void
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const { scrollYProgress } = useScroll()
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  
  // Smooth scroll progress
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 })
  
  // Parallax effects
  const y1 = useTransform(smoothProgress, [0, 1], [0, -200])
  const y2 = useTransform(smoothProgress, [0, 1], [0, -100])
  const opacity = useTransform(smoothProgress, [0, 0.2], [1, 0])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const cardRotateX = useMotionValue(0)
  const cardRotateY = useMotionValue(0)

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const rotateX = ((y - centerY) / centerY) * -10
    const rotateY = ((x - centerX) / centerX) * 10
    cardRotateX.set(rotateX)
    cardRotateY.set(rotateY)
  }

  const handleCardMouseLeave = () => {
    cardRotateX.set(0)
    cardRotateY.set(0)
  }

  return (
    <div ref={containerRef} className="relative min-h-screen bg-background overflow-hidden">
      {/* Noise Texture */}
      <div className="fixed inset-0 opacity-[0.015] pointer-events-none z-0"
           style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }} />
      
      {/* Animated Mesh Gradients */}
      <motion.div
        className="fixed top-0 left-0 w-[800px] h-[800px] rounded-full blur-[120px] opacity-30 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, #6366F1 0%, transparent 70%)',
          x: mousePosition.x * 0.02,
          y: mousePosition.y * 0.02,
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.4, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="fixed bottom-0 right-0 w-[800px] h-[800px] rounded-full blur-[120px] opacity-30 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, #10B981 0%, transparent 70%)',
          x: mousePosition.x * -0.02,
          y: mousePosition.y * -0.02,
        }}
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.4, 0.3, 0.4],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Floating Glass Shapes */}
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          className="fixed w-32 h-32 rounded-3xl backdrop-blur-sm border border-white/10 pointer-events-none"
          style={{
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(16, 185, 129, 0.1))',
            left: `${20 + i * 30}%`,
            top: `${10 + i * 20}%`,
          }}
          animate={{
            y: [0, -30, 0],
            rotate: [0, 10, 0],
          }}
          transition={{
            duration: 5 + i,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.5
          }}
        />
      ))}

      <div className="relative z-10">
        {/* Hero Section */}
        <motion.section
          className="min-h-screen flex items-center justify-center px-4 pt-20"
          style={{ opacity }}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-8 mb-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20"
              >
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  AI-Powered Productivity
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="text-6xl md:text-8xl font-bold tracking-tight leading-[1.1]"
              >
                Master your day,{' '}
                <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient">
                  without the stress
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
              >
                The first AI-powered companion that aligns your daily tasks with your mood and career goals.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <button
                  onClick={onGetStarted}
                  className="group relative px-8 py-4 rounded-2xl overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent transition-transform group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 blur-xl transition-opacity" />
                  <span className="relative flex items-center gap-2 text-white font-semibold">
                    Start as Student
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
                
                <button
                  onClick={onGetStarted}
                  className="group px-8 py-4 rounded-2xl border border-border bg-card/50 backdrop-blur-sm hover:border-primary/50 hover:bg-card transition-all"
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <Building2 className="w-5 h-5" />
                    For Companies
                  </span>
                </button>
              </motion.div>
            </div>

            {/* 3D Floating Dashboard Mockup */}
            <motion.div
              style={{
                y: y2,
                rotateX: cardRotateX,
                rotateY: cardRotateY,
              }}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              className="perspective-1000"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.4 }}
                className="relative max-w-5xl mx-auto rounded-3xl border border-border/50 bg-card/50 backdrop-blur-xl shadow-2xl overflow-hidden"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Dashboard Content */}
                <div className="p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                    </div>
                    <div className="text-sm text-muted-foreground">uflow — Daily Flow</div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Mood Check-in */}
                    <motion.div
                      className="p-6 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10"
                      whileHover={{ scale: 1.02 }}
                    >
                      <h3 className="font-semibold mb-4">How are you feeling?</h3>
                      <div className="space-y-2">
                        {['😊 Great', '🙂 Good', '😐 Okay'].map((mood, i) => (
                          <motion.div
                            key={i}
                            className="p-3 rounded-xl bg-card/50 border border-border/50"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 + i * 0.1 }}
                          >
                            {mood}
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>

                    {/* Generated Flow */}
                    <motion.div
                      className="p-6 rounded-2xl bg-gradient-to-br from-accent/5 to-primary/5 border border-accent/10"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="w-5 h-5 text-accent" />
                        <h3 className="font-semibold">Your Daily Plan</h3>
                      </div>
                      <div className="space-y-2">
                        {['Review UI Internship', '15-min Meditation', 'Practice React'].map((task, i) => (
                          <motion.div
                            key={i}
                            className="flex items-center gap-3 p-3 rounded-xl bg-card/50 border border-border/50"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.8 + i * 0.1 }}
                          >
                            <CheckCircle2 className="w-4 h-4 text-accent" />
                            <span className="text-sm">{task}</span>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                </div>

                {/* Connecting Line Animation */}
                <svg className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none" width="100" height="100">
                  <motion.line
                    x1="0"
                    y1="50"
                    x2="100"
                    y2="50"
                    stroke="url(#gradient)"
                    strokeWidth="2"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366F1" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                  </defs>
                </svg>
              </motion.div>
            </motion.div>
          </div>
        </motion.section>

        {/* Bento Grid Section */}
        <section className="py-32 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center mb-16"
            >
              <h2 className="text-5xl font-bold mb-4">The Flow System</h2>
              <p className="text-xl text-muted-foreground">Four pillars of mindful productivity</p>
            </motion.div>

            <div className="grid md:grid-cols-4 gap-4">
              {/* Card 1: Mood Sensor */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                whileHover={{ y: -8 }}
                className="p-8 rounded-3xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-all group"
              >
                <motion.div
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mb-6"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                </motion.div>
                <h3 className="text-xl font-semibold mb-2">Mood Sensor</h3>
                <p className="text-muted-foreground text-sm">Real-time emotional intelligence that adapts to how you feel</p>
              </motion.div>

              {/* Card 2: AI Matchmaker */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                whileHover={{ y: -8 }}
                className="p-8 rounded-3xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-accent/30 transition-all group relative overflow-hidden"
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
                <div className="relative">
                  <motion.div
                    className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center mb-6"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Zap className="w-8 h-8 text-accent" />
                  </motion.div>
                  <h3 className="text-xl font-semibold mb-2">AI Matchmaker</h3>
                  <p className="text-muted-foreground text-sm">Opportunities that glow when they match your skills</p>
                </div>
              </motion.div>

              {/* Card 3: Privacy Shield */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                whileHover={{ y: -8 }}
                className="p-8 rounded-3xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-all group"
              >
                <motion.div
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mb-6"
                  animate={{ rotateY: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <Shield className="w-8 h-8 text-primary" />
                </motion.div>
                <h3 className="text-xl font-semibold mb-2">Privacy Shield</h3>
                <p className="text-muted-foreground text-sm">Your data encrypted, protected, and never sold</p>
              </motion.div>

              {/* Card 4: University Integration */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4 }}
                whileHover={{ y: -8 }}
                className="p-8 rounded-3xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-accent/30 transition-all"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center mb-6">
                  <Users className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-2">University Integration</h3>
                <div className="flex flex-wrap gap-2 mt-4">
                  {['MIT', 'Stanford', 'Harvard'].map((uni, i) => (
                    <motion.span
                      key={i}
                      className="px-3 py-1 rounded-full bg-muted/50 text-xs"
                      initial={{ opacity: 0, scale: 0 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      viewport={{ once: true }}
                    >
                      {uni}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Horizontal Scroll Steps */}
        <section className="py-32 px-4 overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <motion.h2
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-5xl font-bold text-center mb-16"
            >
              How it works
            </motion.h2>

            <div className="flex overflow-x-auto gap-8 pb-8 snap-x snap-mandatory scrollbar-hide">
              {[
                { step: '01', title: 'Check-in', desc: 'Start your day by sharing how you feel. No judgment, just awareness.', icon: '🌤️' },
                { step: '02', title: 'AI Synthesis', desc: 'Our AI analyzes your mood, skills, and goals to craft your perfect day.', icon: '✨' },
                { step: '03', title: 'Action', desc: 'Execute your personalized plan. Track progress. Achieve more, stress less.', icon: '🎯' }
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 100 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.2 }}
                  className="flex-shrink-0 w-80 snap-center"
                >
                  <div className="p-8 rounded-3xl bg-card/50 backdrop-blur-sm border border-border/50 h-full">
                    <div className="text-6xl mb-6">{item.icon}</div>
                    <div className="text-primary font-bold mb-2">Step {item.step}</div>
                    <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Ethics Section */}
        <section className="py-32 px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative p-16 rounded-[3rem] bg-gradient-to-br from-card via-card to-primary/5 border-2 border-primary/20 overflow-hidden"
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5"
                animate={{ opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 4, repeat: Infinity }}
              />
              
              <div className="relative text-center space-y-6">
                <Lock className="w-16 h-16 mx-auto text-primary" />
                <h2 className="text-4xl md:text-6xl font-bold leading-tight">
                  No Social Feed.{' '}
                  <span className="text-muted-foreground">No Noise.</span>{' '}
                  <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    No Addiction.
                  </span>
                </h2>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  We believe productivity should empower, not drain. That's why uflow is built on respect, privacy, and your wellbeing.
                </p>
                <div className="flex flex-wrap justify-center gap-4 pt-8">
                  {['🔒 Privacy First', '🚫 No Tracking', '✅ Open Ethics'].map((badge, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="px-6 py-3 rounded-full bg-card border border-border font-semibold"
                    >
                      {badge}
                    </motion.span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-32 px-4">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center space-y-8"
          >
            <h2 className="text-5xl md:text-6xl font-bold">
              Ready to master your day?
            </h2>
            <button
              onClick={onGetStarted}
              className="group relative px-10 py-5 rounded-2xl overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent transition-transform group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 blur-2xl transition-opacity" />
              <span className="relative flex items-center gap-2 text-white text-lg font-semibold">
                Get Started Free
                <TrendingUp className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </span>
            </button>
          </motion.div>
        </section>
      </div>

      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
      `}</style>
    </div>
  )
}
