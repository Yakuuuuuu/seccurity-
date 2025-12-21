import { useNavigate } from "react-router-dom";
import { ArrowRight, Music } from "lucide-react";

const Hero = () => {
  const navigate = useNavigate();
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-2xl shadow-2xl mt-6 mb-12">
      <div className="absolute inset-0 bg-black opacity-10"></div>
      <div className="relative flex flex-col md:flex-row items-center justify-between px-8 md:px-16 py-16 md:py-20">
        {/* Text Section */}
        <div className="md:w-1/2 text-left text-white z-10 mb-8 md:mb-0">
          <div className="flex items-center gap-2 mb-4">
            <Music className="w-8 h-8 text-yellow-300" />
            <span className="text-sm font-semibold text-yellow-300 uppercase tracking-wider">Premium Instruments</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Welcome to <span className="text-yellow-300">musicio</span>
          </h1>
          <p className="text-xl text-blue-100 mb-8 leading-relaxed max-w-lg">
            Discover, compare, and buy your favorite musical instruments online. Simple, fast, and reliable.
          </p>
          <button
            onClick={() => navigate("/menu")}
            className="group bg-white text-blue-700 py-4 px-10 text-lg font-semibold rounded-xl hover:bg-yellow-300 hover:text-blue-900 transition-all duration-300 shadow-lg hover:shadow-2xl hover:scale-105 flex items-center gap-2"
          >
            Shop Instruments
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        {/* Image Section */}
        <div className="md:w-1/2 flex justify-center md:ml-8 z-10">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-300/20 to-transparent rounded-2xl blur-2xl"></div>
            <img
              src="/src/assets/images/hungerend.png"
              alt="Musical Instruments"
              className="relative w-full max-w-lg rounded-2xl shadow-2xl transform hover:scale-105 transition-transform duration-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
