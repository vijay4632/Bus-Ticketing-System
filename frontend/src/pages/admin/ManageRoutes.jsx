import React, { useState, useEffect } from 'react';
import routeService from '../../services/routeService';
import busService from '../../services/busService';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';

const ManageRoutes = () => {
    const [routes, setRoutes] = useState([]);
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentRoute, setCurrentRoute] = useState(null);

    const [formData, setFormData] = useState({
        from: '',
        to: '',
        distance: '',
        duration: '',
        departureTime: '',
        arrivalTime: '',
        baseFare: '',
        bus: '',
        journeyDate: '',
    });

    useEffect(() => {
        fetchRoutesAndBuses();
    }, []);

    const fetchRoutesAndBuses = async () => {
        try {
            const routesData = await routeService.getAllRoutes();
            setRoutes(routesData.routes || []);

            const busesData = await busService.getAllBuses();
            setBuses(busesData.buses || []);
        } catch (error) {
            toast.error('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const openModal = (route = null) => {
        if (route) {
            setCurrentRoute(route);
            setFormData({
                from: route.from,
                to: route.to,
                distance: route.distance,
                duration: route.duration,
                departureTime: route.departureTime,
                arrivalTime: route.arrivalTime,
                baseFare: route.baseFare,
                bus: route.bus?._id || '',
                journeyDate: new Date(route.journeyDate).toISOString().split('T')[0],
            });
        } else {
            setCurrentRoute(null);
            setFormData({
                from: '',
                to: '',
                distance: '',
                duration: '',
                departureTime: '',
                arrivalTime: '',
                baseFare: '',
                bus: buses.length > 0 ? buses[0]._id : '',
                journeyDate: new Date().toISOString().split('T')[0],
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (currentRoute) {
                await routeService.updateRoute(currentRoute._id, formData);
                toast.success('Route updated successfully');
            } else {
                await routeService.createRoute(formData);
                toast.success('Route created successfully');
            }
            setIsModalOpen(false);
            fetchRoutesAndBuses();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save route');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this route?')) {
            try {
                await routeService.deleteRoute(id);
                toast.success('Route deleted successfully');
                fetchRoutesAndBuses();
            } catch (error) {
                toast.error('Failed to delete route');
            }
        }
    };

    if (loading) return <div>Loading routes...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Manage Routes</h1>
                <button
                    onClick={() => openModal()}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700"
                >
                    <FaPlus />
                    <span>Add Route</span>
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Route Path</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Journey Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bus</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fare</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {routes.map((route) => (
                            <tr key={route._id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">{route.from} → {route.to}</div>
                                    <div className="text-sm text-gray-500">{route.departureTime} - {route.arrivalTime} ({route.duration})</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(route.journeyDate).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {route.bus ? route.bus.busName : 'Unknown Bus'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{route.baseFare}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button onClick={() => openModal(route)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                                        <FaEdit />
                                    </button>
                                    <button onClick={() => handleDelete(route._id)} className="text-red-600 hover:text-red-900">
                                        <FaTrash />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {routes.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                                    No routes found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-6">{currentRoute ? 'Edit Route' : 'Add New Route'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">From (Source)</label>
                                    <input
                                        type="text"
                                        name="from"
                                        value={formData.from}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">To (Destination)</label>
                                    <input
                                        type="text"
                                        name="to"
                                        value={formData.to}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Distance (in km)</label>
                                    <input
                                        type="number"
                                        name="distance"
                                        value={formData.distance}
                                        onChange={handleInputChange}
                                        required
                                        min="1"
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Duration (e.g., 5h 30m)</label>
                                    <input
                                        type="text"
                                        name="duration"
                                        value={formData.duration}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Departure Time</label>
                                    <input
                                        type="time"
                                        name="departureTime"
                                        value={formData.departureTime}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Arrival Time</label>
                                    <input
                                        type="time"
                                        name="arrivalTime"
                                        value={formData.arrivalTime}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Base Fare (₹)</label>
                                    <input
                                        type="number"
                                        name="baseFare"
                                        value={formData.baseFare}
                                        onChange={handleInputChange}
                                        required
                                        min="0"
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Journey Date</label>
                                    <input
                                        type="date"
                                        name="journeyDate"
                                        value={formData.journeyDate}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700">Assign Bus</label>
                                    <select
                                        name="bus"
                                        value={formData.bus}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    >
                                        <option value="" disabled>Select a bus</option>
                                        {buses.map((bus) => (
                                            <option key={bus._id} value={bus._id}>
                                                {bus.busName} ({bus.busNumber}) - {bus.type}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex justify-end space-x-4 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 border border-gray-300 rounded shadow-sm text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded shadow-sm hover:bg-blue-700"
                                >
                                    {currentRoute ? 'Update Route' : 'Create Route'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageRoutes;
