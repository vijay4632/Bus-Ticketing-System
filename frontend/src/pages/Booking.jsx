import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import bookingService from '../services/bookingService';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaUserPlus, FaTrash, FaCheckCircle, FaBus, FaClock, FaMapMarkerAlt } from 'react-icons/fa';

const Booking = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();

    const route = location.state?.route;

    const [passengers, setPassengers] = useState([{ name: '', age: '', gender: 'Male' }]);
    const [seats, setSeats] = useState([]);
    const [loading, setLoading] = useState(false);

    // If no route data was passed in state, go back
    if (!route) {
        navigate('/search');
        return null;
    }

    const handleAddPassenger = () => {
        // A simple bus mock: allow max 6 passengers per booking at once
        if (passengers.length >= 6) {
            toast.error('Maximum 6 passengers allowed per booking');
            return;
        }

        // Check if seats required are available
        if (passengers.length >= route.bus.availableSeats) {
            toast.error('Not enough seats available');
            return;
        }

        setPassengers([...passengers, { name: '', age: '', gender: 'Male' }]);
    };

    const handleRemovePassenger = (index) => {
        if (passengers.length === 1) return;
        const newPassengers = passengers.filter((_, i) => i !== index);
        setPassengers(newPassengers);
    };

    const handlePassengerChange = (index, field, value) => {
        const newPassengers = [...passengers];
        newPassengers[index][field] = value;
        setPassengers(newPassengers);
    };

    const generateRandomSeats = (count) => {
        // Generate random seat numbers since the backend `Booking` model expects an array of Numbers
        const result = [];
        for (let i = 0; i < count; i++) {
            // Generate a random seat number between 1 and 40 (assuming 40 total seats)
            const num = Math.floor(Math.random() * 40) + 1;
            result.push(num);
        }
        return result;
    };

    const handleBookTicket = async (e) => {
        e.preventDefault();

        if (!isAuthenticated) {
            toast.error('Please login to book tickets');
            navigate('/login', { state: { from: `/booking/${id}` } });
            return;
        }

        // Validate passengers
        for (const p of passengers) {
            if (!p.name.trim() || !p.age) {
                toast.error('Please fill all passenger details');
                return;
            }
        }

        setLoading(true);
        const assignedSeats = generateRandomSeats(passengers.length);

        try {
            const bookingData = {
                busId: route.bus._id,
                routeId: route._id,
                seats: assignedSeats,
                journeyDate: route.journeyDate,
                passengerDetails: passengers
            };

            await bookingService.createBooking(bookingData);

            toast.success('Ticket booked successfully!');
            navigate('/my-bookings');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Booking failed');
        } finally {
            setLoading(false);
        }
    };

    const totalFare = passengers.length * route.baseFare;

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4 max-w-5xl">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Confirm Booking</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Passenger Details Form */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold flex items-center text-gray-800">
                                    <FaUserPlus className="mr-2 text-blue-600" />
                                    Passenger Details
                                </h2>
                                <button
                                    type="button"
                                    onClick={handleAddPassenger}
                                    className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100 font-semibold transition"
                                >
                                    + Add Passenger
                                </button>
                            </div>

                            <form id="booking-form" onSubmit={handleBookTicket} className="space-y-6">
                                {passengers.map((passenger, index) => (
                                    <div key={index} className="p-4 border border-gray-100 rounded-lg bg-gray-50 relative">
                                        {passengers.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemovePassenger(index)}
                                                className="absolute top-4 right-4 text-red-400 hover:text-red-600 transition"
                                            >
                                                <FaTrash />
                                            </button>
                                        )}

                                        <h3 className="text-sm font-semibold text-gray-600 mb-3">Passenger {index + 1}</h3>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={passenger.name}
                                                    onChange={(e) => handlePassengerChange(index, 'name', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                    placeholder="e.g. John Doe"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                                                <input
                                                    type="number"
                                                    required
                                                    min="1"
                                                    max="120"
                                                    value={passenger.age}
                                                    onChange={(e) => handlePassengerChange(index, 'age', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                    placeholder="Age"
                                                />
                                            </div>

                                            <div className="md:col-span-3">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                                                <div className="flex space-x-4">
                                                    {['Male', 'Female', 'Other'].map(gender => (
                                                        <label key={gender} className="flex items-center space-x-2">
                                                            <input
                                                                type="radio"
                                                                name={`gender-${index}`}
                                                                value={gender}
                                                                checked={passenger.gender === gender}
                                                                onChange={(e) => handlePassengerChange(index, 'gender', e.target.value)}
                                                                className="text-blue-600 focus:ring-blue-500"
                                                            />
                                                            <span>{gender}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </form>
                        </div>
                    </div>

                    {/* Journey Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
                            <h2 className="text-xl font-bold mb-4 border-b pb-2 text-gray-800">Journey Summary</h2>

                            <div className="space-y-4 mb-6">
                                <div className="flex items-start">
                                    <FaBus className="text-blue-600 mt-1 mr-3 text-lg" />
                                    <div>
                                        <p className="font-semibold text-gray-800">{route.bus.busName}</p>
                                        <p className="text-sm text-gray-500">{route.bus.type}</p>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center bg-gray-50 p-3 rounded">
                                    <div className="text-center">
                                        <p className="text-lg font-bold text-gray-800">{route.departureTime}</p>
                                        <p className="text-xs text-gray-500">{route.from}</p>
                                    </div>
                                    <div className="text-center px-2">
                                        <p className="text-xs text-gray-400">{route.duration}</p>
                                        <div className="w-16 h-px bg-gray-300 my-1 mx-auto"></div>
                                        <p className="text-xs text-gray-400">{route.distance} km</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-lg font-bold text-gray-800">{route.arrivalTime}</p>
                                        <p className="text-xs text-gray-500">{route.to}</p>
                                    </div>
                                </div>

                                <div className="flex justify-between text-sm py-2 border-b border-gray-100">
                                    <span className="text-gray-600">Journey Date</span>
                                    <span className="font-medium">{new Date(route.journeyDate).toLocaleDateString()}</span>
                                </div>

                                <div className="flex justify-between text-sm py-2 border-b border-gray-100">
                                    <span className="text-gray-600">Passengers</span>
                                    <span className="font-medium">{passengers.length}</span>
                                </div>

                                <div className="flex justify-between text-sm py-2 border-b border-gray-100">
                                    <span className="text-gray-600">Price per seat</span>
                                    <span className="font-medium">₹{route.baseFare}</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center mb-6">
                                <span className="text-lg font-bold text-gray-800">Total Amount</span>
                                <span className="text-2xl font-bold text-green-600">₹{totalFare}</span>
                            </div>

                            <button
                                type="submit"
                                form="booking-form"
                                disabled={loading}
                                className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                <FaCheckCircle className="mr-2" />
                                {loading ? 'Processing...' : 'Proceed to Pay'}
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Booking;
