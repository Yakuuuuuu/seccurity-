import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import logo from '../../../assets/images/logo.svg';

const Navbar = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="w-full flex justify-between items-center bg-white shadow px-6 py-4">
            <div className="flex items-center gap-2">
                <img src={logo} alt="logo" className="w-10 h-8" />
                <span className="text-xl font-bold text-blue-700">Admin</span>
            </div>
            <button
                onClick={handleLogout}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
                Logout
            </button>
        </nav>
    );
};

export default Navbar;
