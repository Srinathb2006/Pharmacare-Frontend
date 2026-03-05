import React from "react";
import { motion } from "motion/react";
import {
  Pill,
  ShoppingCart,
  Package,
  BarChart3,
  FileText,
  Shield,
  Bell,
  ArrowRight,
  Sparkles,
  Zap
} from "lucide-react";

export function LandingPage({ onNavigateToLogin }) {
  const features = [
    {
      icon: ShoppingCart,
      title: "Point of Sale",
      description:
        "Fast and efficient billing system with cart management and instant receipt generation.",
      gradient: "from-emerald-500 to-teal-500"
    },
    {
      icon: Package,
      title: "Inventory Management",
      description:
        "Real-time stock tracking with low stock alerts, expiry date monitoring, and batch management.",
      gradient: "from-teal-500 to-cyan-500"
    },
    {
      icon: BarChart3,
      title: "Reports & Analytics",
      description:
        "Comprehensive sales reports, profit analysis, and staff performance metrics with visual charts.",
      gradient: "from-blue-500 to-indigo-500"
    },
    {
      icon: FileText,
      title: "Prescription Management",
      description:
        "Digital prescription upload, verification workflow, and patient history tracking.",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: Shield,
      title: "Role-Based Access",
      description:
        "Secure access control with Admin, Pharmacist, and Inventory Manager roles.",
      gradient: "from-amber-500 to-orange-500"
    },
    {
      icon: Bell,
      title: "Smart Alerts",
      description:
        "Automated notifications for low stock, expiring medicines, and important updates.",
      gradient: "from-rose-500 to-red-500"
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 relative overflow-hidden font-sans selection:bg-emerald-100 selection:text-emerald-900">

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
          className="absolute top-[-10rem] right-[-10rem] w-[40rem] h-[40rem] bg-emerald-200/30 rounded-full blur-[100px]"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1.1 }}
          transition={{ duration: 3, repeat: Infinity, repeatType: "reverse", delay: 0.5 }}
          className="absolute top-[30%] left-[-15rem] w-[35rem] h-[35rem] bg-cyan-200/20 rounded-full blur-[100px]"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1.2 }}
          transition={{ duration: 4, repeat: Infinity, repeatType: "reverse", delay: 1 }}
          className="absolute bottom-[-10rem] right-[20%] w-[40rem] h-[40rem] bg-blue-200/20 rounded-full blur-[100px]"
        />
      </div>

      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="sticky top-4 mx-4 md:mx-auto md:max-w-7xl bg-white/70 backdrop-blur-xl border border-white/20 shadow-2xl shadow-emerald-900/5 rounded-3xl z-50"
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                whileHover={{ rotate: 10, scale: 1.1 }}
                className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-2.5 rounded-2xl shadow-xl shadow-emerald-200"
              >
                <Pill className="w-7 h-7 text-white" />
              </motion.div>
              <div className="flex flex-col">
                <h1 className="font-bold text-xl tracking-tight text-gray-900 leading-none">PharmaCare</h1>
                <p className="text-[0.65rem] font-bold text-emerald-600 uppercase tracking-widest mt-1">Health Systems</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-3xl font-bold text-lg shadow-2xl shadow-emerald-200 transition-all flex items-center justify-center gap-3 group"
                onClick={onNavigateToLogin}
              >
                Start Now
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      <section className="relative pt-20 pb-32 md:pt-32 md:pb-48 flex flex-col items-center text-center px-6">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="relative z-10"
        >
          <motion.h1
            variants={itemVariants}
            className="text-[2.75rem] md:text-7xl lg:text-[5.5rem] font-bold text-slate-900 tracking-tight leading-[1.1] mb-8 max-w-5xl"
          >
            Everything Your Pharmacy <br className="hidden md:block" />
            <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent"> Needs in One Place.</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-lg md:text-2xl text-slate-500 max-w-3xl mb-12 leading-relaxed font-medium mx-auto"
          >
            The most advanced pharmacy management platform designed to automate <br className="hidden md:block" />
            inventory, streamline POS, and secure patient records.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-5 justify-center"
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 20px 40px -10px rgba(5, 150, 105, 0.3)" }}
              whileTap={{ scale: 0.95 }}
              className="px-10 h-16 bg-emerald-600 hover:bg-emerald-700 text-white rounded-3xl font-bold text-lg shadow-2xl shadow-emerald-200 transition-all flex items-center justify-center gap-3 group"
              onClick={onNavigateToLogin}
            >
              Start Now
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center"
        >
          <div className="w-[80%] h-[80%] bg-emerald-400/5 rounded-full blur-[120px]" />
        </motion.div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center text-center mb-20"
        >
          <div className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-[0.2em] mb-6">Features</div>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Powerful Tools for Modern Healthcare</h2>
          <p className="text-xl text-slate-500 max-w-2xl font-medium">Built by pharmacists, for pharmacists. Every tool you need to scale your clinical workspace.</p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ y: -10, boxShadow: "0 30px 60px -12px rgba(5, 150, 105, 0.15)" }}
              className="bg-white/60 backdrop-blur-sm p-8 rounded-[2.5rem] border border-white shadow-2xl shadow-emerald-900/5 transition-all duration-500 group cursor-pointer active:scale-95"
            >
              <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mb-8 shadow-xl group-hover:scale-110 transition-transform duration-500`}>
                <feature.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">{feature.title}</h3>
              <p className="text-slate-500 font-medium leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-32">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-slate-900 rounded-[3.5rem] p-12 md:p-24 relative overflow-hidden text-center shadow-3xl"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
          </div>
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1]
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/20 blur-[100px]"
          />
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{ duration: 5, repeat: Infinity, delay: 1 }}
            className="absolute -bottom-24 -left-24 w-64 h-64 bg-cyan-500/20 blur-[100px]"
          />

          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Zap className="text-emerald-400 w-12 h-12 mb-8" />
            </motion.div>
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-8 tracking-tight">
              Ready to Upgrade Your <br className="hidden md:block" /> Pharmacy Workspace?
            </h2>
            <p className="text-xl text-slate-400 mb-12 max-w-2xl font-medium">Join 5,000+ pharmacies using PharmaCare to deliver better care, faster.</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-12 h-16 bg-white hover:bg-emerald-50 text-slate-900 rounded-3xl font-bold text-xl shadow-2xl transition-all flex items-center gap-3"
              onClick={onNavigateToLogin}
            >
              Get Access Now
              <ArrowRight className="w-6 h-6" />
            </motion.button>
          </div>
        </motion.div>
      </section>

      <footer className="bg-white border-t border-slate-100 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-4">
            <div className="bg-slate-100 p-2 rounded-xl">
              <Pill className="w-5 h-5 text-slate-600" />
            </div>
            <div className="flex flex-col">
              <p className="font-bold text-slate-900 tracking-tight">PharmaCare</p>
              <p className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Healthcare System</p>
            </div>
          </div>
          <p className="text-sm font-bold text-slate-400 tracking-wider uppercase">
            © 2026 PharmaCare Architecture Inc.
          </p>
        </div>
      </footer>
    </div>
  );
}
