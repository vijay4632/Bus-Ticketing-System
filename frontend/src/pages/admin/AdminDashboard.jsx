import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { FaBus, FaRoute, FaTicketAlt } from 'react-icons/fa';

const AdminDashboard = () => {
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname === path ? 'bg-blue-700 text-white' : 'text-blue-100 hover:bg-blue-700 hover:text-white';
    };

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar */}
            <div className="w-64 bg-blue-800 text-white shadow-lg">
                <div className="p-6">
                    <h2 className="text-2xl font-bold">Admin Panel</h2>
                </div>
                <nav className="mt-4">
                    <Link
                        to="/admin/buses"
                        className={`flex items-center space-x-3 px-6 py-4 transition-colors ${isActive('/admin/buses')}`}
                    >
                        <FaBus />
                        <span>Manage Buses</span>
                    </Link>
                    <Link
                        to="/admin/routes"
                        className={`flex items-center space-x-3 px-6 py-4 transition-colors ${isActive('/admin/routes')}`}
                    >
                        <FaRoute />
                        <span>Manage Routes</span>
                    </Link>
                    <Link
                        to="/admin/bookings"
                        className={`flex items-center space-x-3 px-6 py-4 transition-colors ${isActive('/admin/bookings')}`}
                    >
                        <FaTicketAlt />
                        <span>All Bookings</span>
                    </Link>
                </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8 overflow-y-auto">
                <Outlet />
            </div>
        </div>
    );
};

export default AdminDashboard;
