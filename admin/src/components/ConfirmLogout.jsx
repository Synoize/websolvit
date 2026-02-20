import React from 'react'
import { useAuth } from '../contexts/AuthContext';
import ButtonLoader from './ButtonLoader';

const ConfirmLogout = ({ trigger }) => {
    const { logout, isLoading } = useAuth();
    
    const handleLogout = async () => {
        await logout();
    };

    return (
        <div className="fixed h-screen inset-0 z-50 flex items-center justify-center bg-[#00000066]">
            <div className="bg-white rounded-xl p-6 shadow-xl m-6 w-full max-w-md">
                <h2 className="text-lg font-semibold mb-4 text-black">Confirm Logout</h2>
                <p className="mb-6 text-white-light">Are you sure you want to Logout this Account?</p>
                <div className="flex justify-end space-x-4 text-sm font-medium">
                    <button
                        onClick={() => {trigger.setOpenConfirmLogout(false)}}
                        disabled={isLoading}
                        className="px-4 py-2 bg-white-light/20 rounded hover:bg-white-light/30 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <span>{isLoading ? <ButtonLoader /> : 'Cancel'}</span>
                    </button>
                    <button
                        onClick={handleLogout}
                        disabled={isLoading}
                        className="px-4 py-2 bg-primary-dark/90 hover:bg-primary-dark text-white rounded cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <span>{isLoading ? <ButtonLoader /> : 'Confirm'}</span>
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ConfirmLogout