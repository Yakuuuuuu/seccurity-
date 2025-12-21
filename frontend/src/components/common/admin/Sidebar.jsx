
import { Button } from '@/components/common/ui/button';
import { cn } from '@/lib/utils';
import { FaHome, FaClipboardList, FaUser, FaCog, FaArrowLeft, FaArrowRight, FaMusic, FaPlusSquare } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const menuItems = [
    { title: 'Dashboard', icon: FaHome, path: '/admin/dashboard' },
    { title: 'All Instruments', icon: FaMusic, path: '/admin/menu/all-items' },
    { title: 'Add Instrument', icon: FaPlusSquare, path: '/admin/menu/add-item' },
    { title: 'Orders', icon: FaClipboardList, path: '/admin/order/all-orders' },
    { title: 'Users', icon: FaUser, path: '/admin/users' },
    { title: 'Settings', icon: FaCog, path: '/admin/setting' },
];

export default function Sidebar({ collapsed, setCollapsed }) {
    const navigate = useNavigate();

    return (
        <div className={cn('fixed h-screen bg-gray-900 text-white flex flex-col', { 'w-48': !collapsed, 'w-16': collapsed })}>
            <div className="flex items-center justify-between p-4">
                {!collapsed && <span className="text-lg font-semibold">Admin</span>}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCollapsed(!collapsed)}
                    className="transition-transform ml-auto text-white hover:bg-gray-700 hover:text-blue-600"
                >
                    {collapsed ? <FaArrowRight /> : <FaArrowLeft />}
                </Button>
            </div>
            <div className="flex-1 overflow-y-auto flex flex-col gap-1">
                {menuItems.map((item, index) => (
                    <Button
                        key={index}
                        variant="ghost"
                        className={cn('w-full flex items-center gap-3 px-4 py-3 rounded text-base', 'hover:bg-gray-800', 'justify-start')}
                        onClick={() => navigate(item.path)}
                    >
                        <item.icon className="text-lg" />
                        {!collapsed && <span>{item.title}</span>}
                    </Button>
                ))}
            </div>
        </div>
    );
}
