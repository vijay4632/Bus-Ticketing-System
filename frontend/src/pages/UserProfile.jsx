import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaEnvelope, FaPhone, FaIdCard, FaUserTag } from 'react-icons/fa';

const UserProfile = () => {
    const { user } = useAuth();

    if (!user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
                <p className="text-xl text-gray-600">Please log in to view your profile.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 py-8">
            <div className="container mx-auto px-4 max-w-3xl">
                <h1 className="text-3xl font-bold mb-8 text-gray-800">My Profile</h1>

                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="bg-blue-600 p-6 flex items-center mb-6">
                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-blue-600 text-3xl shadow-md">
                            <FaUser />
                        </div>
                        <div className="ml-6 text-white">
                            <h2 className="text-2xl font-bold">{user.name}</h2>
                            <p className="text-blue-100 capitalize">{user.role} Account</p>
                        </div>
                    </div>

                    <div className="p-8 space-y-6">
                        <div className="flex items-center pb-4 border-b border-gray-100">
                            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 mr-4">
                                <FaIdCard className="text-xl" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium tracking-wide">FULL NAME</p>
                                <p className="text-gray-900 font-semibold text-lg">{user.name}</p>
                            </div>
                        </div>

                        <div className="flex items-center pb-4 border-b border-gray-100">
                            <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-500 mr-4">
                                <FaEnvelope className="text-xl" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium tracking-wide">EMAIL ADDRESS</p>
                                <p className="text-gray-900 font-semibold text-lg">{user.email}</p>
                            </div>
                        </div>

                        <div className="flex items-center pb-4 border-b border-gray-100">
                            <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-500 mr-4">
                                <FaPhone className="text-xl" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium tracking-wide">PHONE NUMBER</p>
                                <p className="text-gray-900 font-semibold text-lg">{user.phone}</p>
                            </div>
                        </div>

                        <div className="flex items-center">
                            <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 mr-4">
                                <FaUserTag className="text-xl" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium tracking-wide">ROLE</p>
                                <p className="text-gray-900 font-semibold text-lg capitalize">{user.role}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
