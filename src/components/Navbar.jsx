import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import logo from "../assets/istockphoto-1362611687-612x612.jpg";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const dashboardPath = role === "student"
    ? "/student/dashboard"
    : role === "instructor"
      ? "/instructor/dashboard"
      : role === "admin"
        ? "/admin/dashboard"
        : "/login";

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.clear();
      alert("Logged out successfully");
      navigate("/login");
    }
  };

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="fixed top-0 w-full z-50 bg-yellow-600/70 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">

        {/* Logo */}
        <div
          onClick={() => {
            if (window.location.pathname === "/") {
              document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
            } else {
              navigate("/");
            }
          }}
          className="flex items-center gap-2 cursor-pointer text-white"
        >
          <img src={logo} alt="logo" className="h-10" />
          <span className="text-xl font-bold">Drive Own</span>
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center">
          <button onClick={() => setIsOpen(!isOpen)} className="text-white hover:text-yellow-400 focus:outline-none">
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Links */}
        <ul className="hidden md:flex items-center gap-8 text-blue-800">
          <li onClick={() => {
            if (window.location.pathname === "/") {
              document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
            } else {
              navigate("/");
            }
          }} className="cursor-pointer hover:text-white">Home</li>

          <li onClick={() => {
            if (window.location.pathname === "/") {
              document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
            } else {
              navigate("/");
              setTimeout(() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" }), 100);
            }
          }} className="cursor-pointer hover:text-white">About Us</li>

          <li onClick={() => {
            if (window.location.pathname === "/") {
              document.getElementById("ourteam")?.scrollIntoView({ behavior: "smooth" });
            } else {
              navigate("/");
              setTimeout(() => document.getElementById("ourteam")?.scrollIntoView({ behavior: "smooth" }), 100);
            }
          }} className="cursor-pointer hover:text-white">Our Team</li>

          <li onClick={() => {
            if (window.location.pathname === "/") {
              document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
            } else {
              navigate("/");
              setTimeout(() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }), 100);
            }
          }} className="cursor-pointer hover:text-white">Contact Us</li>

          {isLoggedIn ? (
            <>
              <li
                onClick={() => navigate(dashboardPath)}
                className="border border-yellow-400 px-5 py-1 rounded-full hover:bg-yellow-400 hover:text-black transition cursor-pointer"
              >
                Dashboard
              </li>
              <li
                onClick={handleLogout}
                className="border border-red-400 px-5 py-1 rounded-full hover:bg-red-400 hover:text-white transition cursor-pointer"
              >
                Logout
              </li>
            </>
          ) : (
            <li
              onClick={() => navigate("/login")}
              className="border border-yellow-400 px-5 py-1 rounded-full hover:bg-yellow-400 hover:text-black transition cursor-pointer"
            >
              Sign In
            </li>
          )}
        </ul>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-yellow-700/95 backdrop-blur-md border-t border-yellow-600 overflow-hidden"
          >
            <ul className="flex flex-col items-center gap-4 py-6 text-white text-lg">
              <li onClick={() => {
                setIsOpen(false);
                if (window.location.pathname === "/") {
                  document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
                } else {
                  navigate("/");
                }
              }} className="cursor-pointer hover:text-yellow-300 w-full text-center py-2">Home</li>

              <li onClick={() => {
                setIsOpen(false);
                if (window.location.pathname === "/") {
                  document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
                } else {
                  navigate("/");
                  setTimeout(() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" }), 100);
                }
              }} className="cursor-pointer hover:text-yellow-300 w-full text-center py-2">About Us</li>

              <li onClick={() => {
                setIsOpen(false);
                if (window.location.pathname === "/") {
                  document.getElementById("ourteam")?.scrollIntoView({ behavior: "smooth" });
                } else {
                  navigate("/");
                  setTimeout(() => document.getElementById("ourteam")?.scrollIntoView({ behavior: "smooth" }), 100);
                }
              }} className="cursor-pointer hover:text-yellow-300 w-full text-center py-2">Our Team</li>

              <li onClick={() => {
                setIsOpen(false);
                if (window.location.pathname === "/") {
                  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                } else {
                  navigate("/");
                  setTimeout(() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }), 100);
                }
              }} className="cursor-pointer hover:text-yellow-300 w-full text-center py-2">Contact Us</li>

              {isLoggedIn ? (
                <>
                  <li
                    onClick={() => {
                      setIsOpen(false);
                      navigate(dashboardPath);
                    }}
                    className="border border-yellow-400 px-8 py-2 rounded-full hover:bg-yellow-400 hover:text-black transition cursor-pointer mt-2"
                  >
                    Dashboard
                  </li>
                  <li
                    onClick={() => {
                      setIsOpen(false);
                      handleLogout();
                    }}
                    className="border border-red-400 px-8 py-2 rounded-full hover:bg-red-400 hover:text-white transition cursor-pointer mt-2"
                  >
                    Logout
                  </li>
                </>
              ) : (
                <li
                  onClick={() => {
                    setIsOpen(false);
                    navigate("/login");
                  }}
                  className="border border-yellow-400 px-8 py-2 rounded-full hover:bg-yellow-400 hover:text-black transition cursor-pointer mt-2"
                >
                  Sign In
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
