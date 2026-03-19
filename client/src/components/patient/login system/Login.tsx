import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { 
  User, 
  Heart, 
  Stethoscope, 
  Shield, 
  Activity, 
  Brain, 
  Pill,
  Syringe,
  Eye,
  Bone,
  Microscope,
  Thermometer,
  Bandage,
  AlertCircle,
  Ambulance,
  ArrowRight,
  Smartphone,
  Calendar
} from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [particles, setParticles] = useState([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestRef = useRef<number | null>(null);

  // Create floating particles for background effect
  useEffect(() => {
    const newParticles = [];
    const shapes = ['circle', 'cross', 'square', 'heart'];
    const colors = ['rgba(103, 176, 209, 0.6)', 'rgba(143, 202, 181, 0.6)', 'rgba(200, 230, 255, 0.6)', 'rgba(255, 255, 255, 0.6)'];
    
    for (let i = 0; i < 30; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 5 + 2,
        speed: Math.random() * 0.5 + 0.2,
        direction: Math.random() * Math.PI * 2,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: Math.random() * 0.5 + 0.3,
      });
    }
    setParticles(newParticles);
  }, []);

  // Canvas animation for medical particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    const drawParticle = (particle) => {
      ctx.beginPath();
      ctx.globalAlpha = particle.opacity;
      ctx.fillStyle = particle.color;
      
      switch(particle.shape) {
        case 'circle':
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'cross':
          ctx.rect(particle.x - particle.size/2, particle.y - particle.size/6, particle.size, particle.size/3);
          ctx.rect(particle.x - particle.size/6, particle.y - particle.size/2, particle.size/3, particle.size);
          ctx.fill();
          break;
        case 'square':
          ctx.rect(particle.x - particle.size/2, particle.y - particle.size/2, particle.size, particle.size);
          ctx.fill();
          break;
        case 'heart':
          const size = particle.size;
          ctx.moveTo(particle.x, particle.y + size/4);
          ctx.bezierCurveTo(
            particle.x, particle.y - size/2,
            particle.x - size, particle.y - size/2,
            particle.x - size, particle.y + size/4
          );
          ctx.bezierCurveTo(
            particle.x - size, particle.y + size,
            particle.x, particle.y + size * 1.5,
            particle.x, particle.y + size * 1.5
          );
          ctx.bezierCurveTo(
            particle.x, particle.y + size * 1.5,
            particle.x + size, particle.y + size,
            particle.x + size, particle.y + size/4
          );
          ctx.bezierCurveTo(
            particle.x + size, particle.y - size/2,
            particle.x, particle.y - size/2,
            particle.x, particle.y + size/4
          );
          ctx.fill();
          break;
      }
    };
    
    const updateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      setParticles(prevParticles => {
        return prevParticles.map(particle => {
          // Update position
          const newX = particle.x + Math.cos(particle.direction) * particle.speed;
          const newY = particle.y + Math.sin(particle.direction) * particle.speed;
          
          // Bounce off edges
          let newDirection = particle.direction;
          if (newX < 0 || newX > canvas.width) {
            newDirection = Math.PI - particle.direction;
          }
          if (newY < 0 || newY > canvas.height) {
            newDirection = -particle.direction;
          }
          
          // Draw particle
          drawParticle({
            ...particle,
            x: newX,
            y: newY,
            direction: newDirection
          });
          
          return {
            ...particle,
            x: newX,
            y: newY,
            direction: newDirection
          };
        });
      });
      
      requestRef.current = requestAnimationFrame(updateParticles);
    };
    
    updateParticles();
    
    return () => {
      if (requestRef.current !== null) {
        cancelAnimationFrame(requestRef.current);
      }
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 120,
        damping: 10
      }
    }
  };

  const buttonVariants = {
    rest: { scale: 1 },
    hover: { 
      scale: 1.05,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    },
    tap: { scale: 0.98 }
  };

  // Pulse animation for medical icons
  const pulseIcon = {
    rest: { scale: 1 },
    pulse: { 
      scale: [1, 1.1, 1],
      transition: { 
        duration: 2, 
        repeat: Infinity,
        repeatDelay: 1
      } 
    }
  };

  // Heartbeat animation
  const heartbeat = {
    rest: { scale: 1 },
    beat: {
      scale: [1, 1.1, 1],
      transition: {
        duration: 0.8,
        repeat: Infinity,
        repeatDelay: 2
      }
    }
  };

  // Floating animation for icons
  const floatingIcon = {
    rest: { y: 0 },
    float: {
      y: [0, -20, 0],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  // Rotating animation for icons
  const rotatingIcon = {
    rest: { rotate: 0 },
    rotate: {
      rotate: 360,
      transition: {
        duration: 15,
        repeat: Infinity,
        ease: ["linear"]
      }
    }
  };

  const handlePatientLogin = () => {
    navigate('/patient/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a3a5f] via-[#0d2b4d] to-[#051a30] relative overflow-hidden">
      {/* Animated gradient background */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-teal-800/10 to-indigo-900/20"
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%'],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "linear"
        }}
        style={{
          backgroundSize: '200% 200%'
        }}
      />
      
      {/* Canvas for medical particle animation */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 opacity-30"
      />
      
      {/* Floating medical icons with varied animations */}
      <motion.div 
        className="absolute top-1/4 left-1/4 text-blue-300/40"
        variants={pulseIcon}
        initial="rest"
        animate="pulse"
      >
        <Heart size={36} />
      </motion.div>
      
      <motion.div 
        className="absolute bottom-1/3 right-1/4 text-teal-300/40"
        variants={pulseIcon}
        initial="rest"
        animate="pulse"
        transition={{ delay: 0.5 }}
      >
        <Stethoscope size={36} />
      </motion.div>

      <motion.div 
        className="absolute top-1/3 right-1/3 text-green-300/40"
        variants={pulseIcon}
        initial="rest"
        animate="pulse"
        transition={{ delay: 1 }}
      >
        <Activity size={36} />
      </motion.div>

      <motion.div 
        className="absolute bottom-1/4 left-1/3 text-purple-300/40"
        variants={pulseIcon}
        initial="rest"
        animate="pulse"
        transition={{ delay: 1.5 }}
      >
        <Brain size={36} />
      </motion.div>
      
      <motion.div 
        className="absolute top-1/2 right-1/2 text-cyan-300/40"
        variants={heartbeat}
        initial="rest"
        animate="beat"
      >
        <Pill size={36} />
      </motion.div>

      {/* Additional floating medical icons */}
      <motion.div 
        className="absolute top-1/5 right-1/5 text-red-300/30"
        variants={floatingIcon}
        initial="rest"
        animate="float"
        transition={{ delay: 0.2, duration: 5 }}
      >
        <Syringe size={32} />
      </motion.div>

      <motion.div 
        className="absolute bottom-1/5 left-1/5 text-yellow-300/30"
        variants={floatingIcon}
        initial="rest"
        animate="float"
        transition={{ delay: 0.7, duration: 6 }}
      >
        <Eye size={32} />
      </motion.div>

      <motion.div 
        className="absolute top-3/4 right-1/6 text-orange-300/30"
        variants={floatingIcon}
        initial="rest"
        animate="float"
        transition={{ delay: 1.2, duration: 7 }}
      >
        <Bone size={32} />
      </motion.div>

      <motion.div 
        className="absolute bottom-2/3 left-1/6 text-pink-300/30"
        variants={floatingIcon}
        initial="rest"
        animate="float"
        transition={{ delay: 0.5, duration: 5.5 }}
      >
        <Microscope size={32} />
      </motion.div>

      <motion.div 
        className="absolute top-1/6 right-1/3 text-lime-300/30"
        variants={floatingIcon}
        initial="rest"
        animate="float"
        transition={{ delay: 1.5, duration: 6.5 }}
      >
        <Thermometer size={32} />
      </motion.div>

      <motion.div 
        className="absolute bottom-1/6 right-1/4 text-amber-300/30"
        variants={floatingIcon}
        initial="rest"
        animate="float"
        transition={{ delay: 0.8, duration: 7.5 }}
      >
        <Bandage size={32} />
      </motion.div>

      <motion.div 
        className="absolute top-2/3 left-1/4 text-emerald-300/30"
        variants={floatingIcon}
        initial="rest"
        animate="float"
        transition={{ delay: 1.1, duration: 5.8 }}
      >
        <AlertCircle size={32} />
      </motion.div>

      <motion.div 
        className="absolute bottom-1/4 right-1/5 text-rose-300/30"
        variants={rotatingIcon}
        initial="rest"
        animate="rotate"
        transition={{ delay: 0.3 }}
      >
        <Ambulance size={32} />
      </motion.div>

      <div className="container mx-auto px-4 py-24 relative z-10">
        <motion.div
          className="max-w-2xl mx-auto"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="flex justify-center mb-8">
            <motion.div
              animate={{
                scale: [1, 1.05, 1],
                rotate: [0, 5, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="p-4 bg-white/10 backdrop-blur-sm rounded-full"
            >
              <Shield className="h-16 w-16 text-blue-400" />
            </motion.div>
          </motion.div>

          <Card className="border-blue-200/30 bg-white/95 shadow-2xl overflow-hidden backdrop-blur-sm">
            <motion.div
              className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-teal-500 rounded-lg blur opacity-15"
              animate={{
                opacity: [0.1, 0.15, 0.1],
                scale: [1, 1.01, 1],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            
            <div className="relative">
              <CardHeader className="text-center pb-8">
                <motion.div variants={itemVariants}>
                  <CardTitle className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                    Welcome to Medinet+
                  </CardTitle>
                </motion.div>
                <motion.div variants={itemVariants}>
                  <CardDescription className="text-gray-600 mt-4 text-lg">
                    Your Trusted Digital Healthcare Partner
                  </CardDescription>
                </motion.div>
              </CardHeader>

              <CardContent className="space-y-8">
                {/* Main Patient Login Button */}
                <motion.div variants={itemVariants}>
                  <motion.div
                    variants={buttonVariants}
                    initial="rest"
                    whileHover="hover"
                    whileTap="tap"
                  >
                    <Button 
                      className="w-full bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white py-8 text-xl font-bold shadow-2xl"
                      onClick={handlePatientLogin}
                      size="lg"
                    >
                      <motion.div
                        variants={floatingIcon}
                        initial="rest"
                        whileHover="float"
                        className="mr-3"
                      >
                        <User className="h-6 w-6" />
                      </motion.div>
                      Access Patient Portal
                      <motion.div
                        variants={floatingIcon}
                        initial="rest"
                        whileHover="float"
                        className="ml-3"
                      >
                        <ArrowRight className="h-6 w-6" />
                      </motion.div>
                    </Button>
                  </motion.div>
                </motion.div>

                {/* Features Grid */}
                <motion.div 
                  variants={itemVariants}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6"
                >
                  {[
                    { icon: Smartphone, text: "24/7 Doctor Consultations" },
                    { icon: Calendar, text: "Easy Appointments" },
                    { icon: Stethoscope, text: "100+ Specialties" }
                  ].map((feature, index) => (
                    <motion.div
                      key={index}
                      className="flex flex-col items-center text-center p-4 bg-blue-50 rounded-lg"
                      whileHover={{ scale: 1.05 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <feature.icon className="h-8 w-8 text-blue-600 mb-2" />
                      <span className="text-sm text-gray-700 font-medium">{feature.text}</span>
                    </motion.div>
                  ))}
                </motion.div>

                {/* Additional Info */}
           
              </CardContent>
            </div>
          </Card>

          <motion.div 
            className="text-center mt-8 text-white/80 space-y-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <p className="text-lg font-semibold">HIPAA-compliant Secure Healthcare Platform</p>
           
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;