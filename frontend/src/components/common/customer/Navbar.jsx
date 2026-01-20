import { Search, ShoppingCart, User } from "lucide-react";
import { useState, useEffect } from "react";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import { VscHeart } from "react-icons/vsc";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import logo from "../../../assets/images/logo.svg";

const Navbar = () => {
    const navigate = useNavigate();
    const { isAuthenticated, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [cartDirty, setCartDirty] = useState(localStorage.getItem('cartDirty') === 'true');

    useEffect(() => {
        const handleStorage = (e) => {
            if (e.key === 'cartDirty') {
                setCartDirty(localStorage.getItem('cartDirty') === 'true');
            }
        };
        const handleCartUpdate = () => setCartDirty(localStorage.getItem('cartDirty') === 'true');
        window.addEventListener('storage', handleStorage);
        window.addEventListener('cart-update', handleCartUpdate);
        // ensure state is correct on mount
        handleCartUpdate();
        return () => {
            window.removeEventListener('storage', handleStorage);
            window.removeEventListener('cart-update', handleCartUpdate);
        };
    }, []);

    const handleLogout = () => {
        confirmAlert({
            title: "Confirm Logout",
            message: "Are you sure you want to logout?",
            buttons: [
                {
                    label: "Yes",
                    onClick: () => {
                        logout();
                        navigate("/");
                    },
                },
                {
                    label: "No",
                },
            ],
        });
    };

    const handleSignInClick = () => navigate("/login");
    const handleSignUpClick = () => navigate("/register");

    const handleSearch = () => {
        if (searchQuery.trim()) {
            navigate(`/searchresult?query=${searchQuery}`);
        }
    };

    const activeLinkStyle = ({ isActive }) =>
        isActive
            ? "text-black border-b-2 border-blue-600 transition duration-300"
            : "text-black text-base hover:border-b-2 hover:border-blue-600 transition duration-300";

    return (
        <div className="bg-white/95 backdrop-blur-md shadow-lg text-black sticky w-full top-0 left-0 z-50 border-b border-gray-200">
            <div className="flex justify-between items-center p-4 max-w-7xl mx-auto">
                {/* Logo Section */}
                <Link to="/" className="flex items-center space-x-3 ml-2 hover:opacity-80 transition-opacity">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center overflow-hidden shadow-lg ring-2 ring-blue-100">
                        <img
                            src={logo}
                            alt="musicio logo"
                            className="w-full h-full object-contain p-2"
                        />
                    </div>
                    <span className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">musicio</span>
                </Link>

                {/* Navigation Links */}
                <div className="hidden md:flex items-center space-x-8">
                    <NavLink to="/" className={activeLinkStyle}><span className="font-medium">Home</span></NavLink>
                    <NavLink to="/menu" className={activeLinkStyle}><span className="font-medium">Shop</span></NavLink>
                    <NavLink to="/about-us" className={activeLinkStyle}><span className="font-medium">About</span></NavLink>
                </div>

                {/* Search Bar */}
                <div className="hidden lg:flex items-center bg-gray-50 border border-gray-200 p-2.5 rounded-xl w-72 shadow-sm hover:shadow-md transition-shadow focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                    <input
                        type="text"
                        placeholder="Search instruments..."
                        className="ml-2 bg-transparent outline-none w-full text-gray-700 placeholder-gray-400 text-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    <button onClick={handleSearch} className="text-gray-500 hover:text-blue-600 ml-2 transition-colors">
                        <Search size={20} />
                    </button>
                </div>

                {/* Icons & Buttons */}
                <div className="flex items-center space-x-3 mr-2">
                    <Link to="/wishlist" className="p-2 text-gray-700 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                        <VscHeart className="w-6 h-6" />
                    </Link>
                    <Link to="/cart" className="p-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all relative">
                        <ShoppingCart className="w-6 h-6" />
                        {cartDirty && (
                            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-600 rounded-full ring-2 ring-white" />
                        )}
                    </Link>
                    {isAuthenticated ? (
                        <div className="relative">
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg"
                            >
                                <User className="w-4 h-4" />
                                <span className="font-medium">My Account</span>
                            </button>
                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white shadow-xl rounded-xl border border-gray-200 overflow-hidden">
                                    <Link to="/profile" className="flex items-center px-4 py-3 hover:bg-blue-50 text-gray-700 transition-colors">
                                        <User className="w-4 h-4 mr-3 text-blue-600" />
                                        <span className="font-medium">Profile</span>
                                    </Link>
                                    <Link to="/my-orders" className="flex items-center px-4 py-3 hover:bg-blue-50 text-gray-700 transition-colors border-t border-gray-100">
                                        <ShoppingCart className="w-4 h-4 mr-3 text-blue-600" />
                                        <span className="font-medium">My Orders</span>
                                    </Link>
                                    <button onClick={handleLogout} className="block w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 transition-colors border-t border-gray-100 font-medium">Logout</button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button onClick={handleSignInClick} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg font-semibold">Sign In</button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Navbar;
