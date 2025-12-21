import Navbar from "@/components/common/admin/Navbar";
import Sidebar from "@/components/common/admin/Sidebar";
import { useState } from 'react';
import { Outlet } from 'react-router-dom';

export default function Layout() {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            <Navbar />
            <div className="flex flex-1">
                <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
                <main className={`flex-1 min-h-0 p-8 transition-all ${collapsed ? 'ml-16' : 'ml-48'}`}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
