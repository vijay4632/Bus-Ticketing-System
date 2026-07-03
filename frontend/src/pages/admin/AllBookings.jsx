import React, { useState, useEffect } from 'react';
import bookingService from '../../services/bookingService';
import toast from 'react-hot-toast';

const AllBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const data = await bookingService.getAllBookings();
            setBookings(data.bookings || []);
        } catch (error) {
            toast.error('Failed to fetch bookings');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading bookings...</div>;

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">All Bookings</h1>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User / Passengers</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Route Info</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Seats / FARE</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {bookings.map((booking) => (
                            <tr key={booking._id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">{booking._id}</td>
                                <td className="px-6 py-4">
                                    <div className="text-sm font-medium text-gray-900">{booking.user?.name || 'Unknown User'}</div>
                                    <div className="text-xs text-gray-500 mt-1">
                                        {booking.passengerDetails?.map((p, idx) => (
                                            <div key={idx}>{p.name} ({p.age}y, {p.gender})</div>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{booking.route?.from} → {booking.route?.to}</div>
                                    <div className="text-xs text-gray-500">Date: {new Date(booking.journeyDate).toLocaleDateString()}</div>
                                    <div className="text-xs text-gray-500">Bus: {booking.bus?.busName}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{booking.seats.join(', ')}</div>
                                    <div className="text-sm font-bold text-green-600">₹{booking.totalFare}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                        booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                            'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {booking.status.toUpperCase()}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {bookings.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                                    No bookings found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AllBookings;
