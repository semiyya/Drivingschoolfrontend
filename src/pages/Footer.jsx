import { Link } from "react-router-dom";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaFacebookF, FaTwitter, FaLinkedinIn, FaYoutube } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-black text-white pt-12 pb-6">

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-12">
        {/* Brand Section */}
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-yellow-500 tracking-tight">
            🚗 Drive Own
          </h2>
          <p className="text-gray-400 leading-relaxed max-w-sm">
            Master the road with confidence. Drive Own provides professional driving instruction tailored to your pace and schedule.
          </p>
          <div className="flex space-x-4">
            <a href="#" className="bg-white/10 p-2.5 rounded-full hover:bg-yellow-500 hover:text-black transition-all duration-300">
              <FaTwitter size={18} />
            </a>
            <a href="#" className="bg-white/10 p-2.5 rounded-full hover:bg-yellow-500 hover:text-black transition-all duration-300">
              <FaFacebookF size={18} />
            </a>
            <a href="#" className="bg-white/10 p-2.5 rounded-full hover:bg-yellow-500 hover:text-black transition-all duration-300">
              <FaYoutube size={18} />
            </a>
            <a href="#" className="bg-white/10 p-2.5 rounded-full hover:bg-yellow-500 hover:text-black transition-all duration-300">
              <FaLinkedinIn size={18} />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="md:ml-auto">
          <h3 className="text-lg font-bold mb-6 uppercase tracking-wider text-gray-200">Navigation</h3>
          <ul className="space-y-3">
            <li><Link to="/about" className="text-gray-400 hover:text-yellow-500 transition-colors duration-200 block">About Us</Link></li>
            <li><Link to="/contact" className="text-gray-400 hover:text-yellow-500 transition-colors duration-200 block">Contact Us</Link></li>
            <li><Link to="/ourteam" className="text-gray-400 hover:text-yellow-500 transition-colors duration-200 block">Our Team</Link></li>
            <li><Link to="/register" className="text-gray-400 hover:text-yellow-500 transition-colors duration-200 block">Register</Link></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="md:ml-auto">
          <h3 className="text-lg font-bold mb-6 uppercase tracking-wider text-gray-200">Contact Us</h3>
          <div className="space-y-4 text-gray-400">
            <p className="flex items-start">
              <FaMapMarkerAlt className="mr-3 text-yellow-500 mt-1 shrink-0" />
              <span>Kerala, India</span>
            </p>
            <p className="flex items-center">
              <FaPhoneAlt className="mr-3 text-yellow-500 shrink-0" />
              <span>+91 9876543210</span>
            </p>
            <p className="flex items-center">
              <FaEnvelope className="mr-3 text-yellow-500 shrink-0" />
              <a href="mailto:driveown@gmail.com" className="hover:text-yellow-500 transition-colors">driveown@gmail.com</a>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="border-t border-gray-900 mt-16 pt-8 text-center text-gray-500 text-sm">
        <p>© {new Date().getFullYear()} Drive Own. All Rights Reserved.</p>
      </div>

    </footer>
  );
}
