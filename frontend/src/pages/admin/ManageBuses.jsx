import React, { useState, useEffect } from 'react';
import busService from '../../services/busService';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';

const ManageBuses = () => {
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentBus, setCurrentBus] = useState(null);
    const [formData, setFormData] = useState({
        busNumber: '',
        busName: '',
        type: 'AC',
        totalSeats: 40,
        amenities: [],
        operatorName: '',
        pricePerSeat: 0,
    });

    const amenitiesList = ['WiFi', 'Charging', 'Toilet', 'AC', 'Blanket', 'Pillow'];
    const busTypes = ['AC', 'Non-AC', 'Sleeper', 'Semi-Sleeper'];

    useEffect(() => {
        fetchBuses();
    }, []);

    const fetchBuses = async () => {
        try {
            const data = await busService.getAllBuses();
            setBuses(data.buses || []);
        } catch (error) {
            toast.error('Failed to fetch buses');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleAmenityToggle = (amenity) => {
        setFormData((prev) => {
            if (prev.amenities.includes(amenity)) {
                return { ...prev, amenities: prev.amenities.filter((a) => a !== amenity) };
            }
            return { ...prev, amenities: [...prev.amenities, amenity] };
        });
    };

    const openModal = (bus = null) => {
        if (bus) {
            setCurrentBus(bus);
            setFormData({
                busNumber: bus.busNumber,
                busName: bus.busName,
                type: bus.type,
                totalSeats: bus.totalSeats,
                amenities: bus.amenities || [],
                operatorName: bus.operatorName,
                pricePerSeat: bus.pricePerSeat,
            });
        } else {
            setCurrentBus(null);
            setFormData({
                busNumber: '',
                busName: '',
                type: 'AC',
                totalSeats: 40,
                amenities: [],
                operatorName: '',
                pricePerSeat: '',
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (currentBus) {
                await busService.updateBus(currentBus._id, formData);
                toast.success('Bus updated successfully');
            } else {
                await busService.createBus(formData);
                toast.success('Bus created successfully');
            }
            setIsModalOpen(false);
            fetchBuses();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save bus');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this bus?')) {
            try {
                await busService.deleteBus(id);
                toast.success('Bus deleted successfully');
                fetchBuses();
            } catch (error) {
                toast.error('Failed to delete bus');
            }
        }
    };

    if (loading) return <div>Loading buses...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Manage Buses</h1>
                <button
                    onClick={() => openModal()}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700"
                >
                    <FaPlus />
                    <span>Add Bus</span>
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bus Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bus Number</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Seats (Avail/Total)</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {buses.map((bus) => (
                            <tr key={bus._id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">{bus.busName}</div>
                                    <div className="text-sm text-gray-500">{bus.operatorName}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{bus.busNumber}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{bus.type}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {bus.availableSeats} / {bus.totalSeats}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button onClick={() => openModal(bus)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                                        <FaEdit />
                                    </button>
                                    <button onClick={() => handleDelete(bus._id)} className="text-red-600 hover:text-red-900">
                                        <FaTrash />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {buses.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                                    No buses found.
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
                        <h2 className="text-2xl font-bold mb-6">{currentBus ? 'Edit Bus' : 'Add New Bus'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Bus Name</label>
                                    <input
                                        type="text"
                                        name="busName"
                                        value={formData.busName}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Bus Number</label>
                                    <input
                                        type="text"
                                        name="busNumber"
                                        value={formData.busNumber}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Operator Name</label>
                                    <input
                                        type="text"
                                        name="operatorName"
                                        value={formData.operatorName}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Type</label>
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleInputChange}
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    >
                                        {busTypes.map((type) => (
                                            <option key={type} value={type}>
                                                {type}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Total Seats</label>
                                    <input
                                        type="number"
                                        name="totalSeats"
                                        value={formData.totalSeats}
                                        onChange={handleInputChange}
                                        required
                                        min="1"
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Price per Seat (₹)</label>
                                    <input
                                        type="number"
                                        name="pricePerSeat"
                                        value={formData.pricePerSeat}
                                        onChange={handleInputChange}
                                        required
                                        min="0"
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
                                <div className="flex flex-wrap gap-2">
                                    {amenitiesList.map((amenity) => (
                                        <button
                                            type="button"
                                            key={amenity}
                                            onClick={() => handleAmenityToggle(amenity)}
                                            className={`px-3 py-1 rounded-full text-sm ${formData.amenities.includes(amenity)
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-200 text-gray-700'
                                                }`}
                                        >
                                            {amenity}
                                        </button>
                                    ))}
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
                                    {currentBus ? 'Update Bus' : 'Create Bus'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageBuses;
