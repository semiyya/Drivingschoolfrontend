import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import businesswoman from "../assets/businesswoman-driving-her-car-city.jpg";
import trainingImage from "../assets/teaching-learner-shutterstock_1328337656-copy.jpg";
import modernVehicleGif from "../assets/b66e14f44dd38a6fac2aff3207345058.gif";

const slides = [
    {
        id: 1,
        image: businesswoman,
        title: "Master the Road",
        subtitle: "Premium driving education tailored for your success and safety.",
        objectPosition: "object-center md:object-top"
    },
    {
        id: 2,
        image: trainingImage,
        title: "Expert Guidance",
        subtitle: "Learn advanced maneuvering patterns from industry-certified instructors.",
        objectPosition: "object-center md:object-top"
    },
    {
        id: 3,
        image: modernVehicleGif,
        title: "Modern Fleet",
        subtitle: "Train with the latest safety technology and vehicle models.",
        objectPosition: "object-[center_20%]" // Shifts the image focus up a bit
    }
];

export default function Home() {
    const navigate = useNavigate();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(0);

    const SLIDE_DURATION = 5000;

    useEffect(() => {
        const timer = setInterval(() => {
            setDirection(1);
            setCurrentIndex((prev) => (prev + 1) % slides.length);
        }, SLIDE_DURATION);
        return () => clearInterval(timer);
    }, []);

    const paginate = (newDirection) => {
        setDirection(newDirection);
        setCurrentIndex((prev) => (prev + newDirection + slides.length) % slides.length);
    };

    const variants = {
        enter: (direction) => ({
            x: direction > 0 ? '100%' : '-100%',
            opacity: 0,
            scale: 1.1
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1,
            scale: 1,
            transition: {
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.6 },
                scale: { duration: 0.8, ease: "easeOut" }
            }
        },
        exit: (direction) => ({
            zIndex: 0,
            x: direction < 0 ? '100%' : '-100%',
            opacity: 0,
            scale: 0.9,
            transition: {
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.4 }
            }
        })
    };

    return (
        <div className="relative h-screen w-full overflow-hidden bg-black font-['Plus_Jakarta_Sans']">
            <AnimatePresence initial={false} custom={direction}>
                <motion.div
                    key={currentIndex}
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="absolute inset-0 w-full h-full"
                >
                    {/* Background Image with Dynamic Zoom Effect */}
                    <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
                        <motion.img
                            key={`img-${currentIndex}`}
                            initial={{ scale: 1 }}
                            animate={{ scale: 1.15 }}
                            transition={{
                                duration: SLIDE_DURATION / 1000,
                                ease: "linear"
                            }}
                            className={`w-full h-full object-cover brightness-75 transform origin-center ${slides[currentIndex].objectPosition}`}
                            src={slides[currentIndex].image}
                            alt={slides[currentIndex].title}
                        />
                    </div>

                    {/* Gradient Overlay for sophisticated look */}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 z-10"></div>

                    {/* Content Section */}
                    <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-6 text-white pt-20">
                        <motion.div
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3, duration: 0.8 }}
                            className="max-w-4xl"
                        >
                            <h1 className="text-5xl sm:text-7xl lg:text-9xl font-extrabold tracking-tighter leading-none mb-6">
                                {slides[currentIndex].title.split(" ").map((word, i) => (
                                    <span key={i} className={i === 1 ? "text-yellow-400 block md:inline" : ""}>
                                        {word}{" "}
                                    </span>
                                ))}
                            </h1>

                            <p className="mt-4 text-lg md:text-2xl text-gray-200 font-medium max-w-2xl mx-auto leading-relaxed opacity-90">
                                {slides[currentIndex].subtitle}
                            </p>

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="mt-12 flex flex-col sm:flex-row gap-6 justify-center"
                            >
                                <button
                                    onClick={() => navigate("/Register")}
                                    className="group relative px-8 sm:px-12 py-3 sm:py-4 bg-yellow-400 text-black rounded-full font-black text-sm uppercase tracking-widest overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(250,204,21,0.4)]"
                                >
                                    <span className="relative z-10">Begin Your Journey</span>
                                    <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                                </button>

                                <button
                                    onClick={() => document.getElementById('about').scrollIntoView({ behavior: 'smooth' })}
                                    className="px-8 sm:px-12 py-3 sm:py-4 border-2 border-white/30 backdrop-blur-md rounded-full font-black text-sm uppercase tracking-widest hover:border-white hover:bg-white/10 transition-all"
                                >
                                    Explore More
                                </button>
                            </motion.div>
                        </motion.div>
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Premium Navigation Controls */}
            <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 z-40 flex justify-between pointer-events-none">
                <button
                    onClick={() => paginate(-1)}
                    className="group pointer-events-auto p-4 rounded-full bg-white/5 hover:bg-white/20 text-white transition-all backdrop-blur-xl border border-white/10 hidden md:flex items-center justify-center"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <button
                    onClick={() => paginate(1)}
                    className="group pointer-events-auto p-4 rounded-full bg-white/5 hover:bg-white/20 text-white transition-all backdrop-blur-xl border border-white/10 hidden md:flex items-center justify-center"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>

            {/* Bottom Progress UI */}
            <div className="absolute bottom-12 left-0 right-0 z-40 px-6 md:px-12">
                <div className="max-w-7xl mx-auto flex items-end justify-between gap-6 md:gap-12">
                    {/* Index Indicator */}
                    <div className="flex gap-4">
                        {slides.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => {
                                    setDirection(index > currentIndex ? 1 : -1);
                                    setCurrentIndex(index);
                                }}
                                className="group relative py-4"
                            >
                                <div className="flex items-center gap-3">
                                    <span className={`text-xs font-black tracking-widest transition-opacity ${index === currentIndex ? "opacity-100" : "opacity-30 group-hover:opacity-60"}`}>
                                        0{index + 1}
                                    </span>
                                    <div className={`h-[2px] w-12 bg-white/20 overflow-hidden relative ${index === currentIndex ? "w-24" : "w-8 group-hover:w-12"} transition-all duration-500`}>
                                        {index === currentIndex && (
                                            <motion.div
                                                key={`progress-${currentIndex}`}
                                                initial={{ x: '-100%' }}
                                                animate={{ x: '0%' }}
                                                transition={{ duration: SLIDE_DURATION / 1000, ease: "linear" }}
                                                className="absolute inset-0 bg-yellow-400"
                                            />
                                        )}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* Scroll Indicator */}
                    <motion.div
                        animate={{ y: [0, 10, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="hidden md:flex flex-col items-center gap-3"
                    >
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Scroll</span>
                        <div className="w-[1px] h-12 bg-gradient-to-b from-yellow-400 to-transparent"></div>
                    </motion.div>
                </div>
            </div>

            {/* Custom Mouse Scroll Animation (Floating) */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-40 hidden lg:block opacity-30">
                <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center p-1">
                    <motion.div
                        animate={{ y: [0, 12, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="w-1 h-2 bg-white rounded-full"
                    />
                </div>
            </div>
        </div>
    );
}
