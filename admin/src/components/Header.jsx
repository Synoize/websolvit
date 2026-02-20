import { User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { assets } from '../assets/assets';
import { NavLink } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Header = () => {
    const { user, getAvatarUrl, getInitials } = useAuth();

    const getRoleBadgeClasses = (role) => {
        switch (role) {
            case 'admin':
                return 'bg-green-600/10 text-green-500';
            case 'employee':
                return 'bg-blue-600/10 text-blue-500';
            case 'client':
                return 'bg-yellow-600/10 text-yellow-500';
            default:
                return 'bg-white-light/10 text-black-light';
        }
    };

    return (
        <header className="bg-white border-b border-white-light px-6 py-4 h-20 flex items-center justify-between sticky top-0 z-50">
            <div className="flex items-center gap-8">
                <span>
                    <img src={assets.logo} alt="Logo" className="h-12 hidden sm:block" />
                    <img src={assets.logo_square} alt="Logo" className="h-12 md:hidden" />
                </span>
                <span className={`hidden md:inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium uppercase ${getRoleBadgeClasses(user?.role)}`}>
                    {user?.role}
                </span>
            </div>
            <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-2 font-medium text-black-light">
                    <User className="w-4 h-4" />
                    <span>
                        {user?.fullName || user?.username}
                    </span>
                </div>
                <span className={`md:hidden inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium uppercase ${getRoleBadgeClasses(user?.role)}`}>
                    {user?.role}
                </span>

                <NavLink to="/profile">
                    {user?.avatar ? (
                        <img
                            src={getAvatarUrl(user.avatar)}
                            alt={user.username}
                            className="w-12 h-12 object-contain"
                            crossOrigin="anonymous"
                        />
                    ) : (
                        <div className="w-12 h-12 rounded-full flex items-center justify-center bg-secondary-light/10 border-white-light/10 text-black-light text-lg font-semibold">
                            {getInitials()}
                        </div>
                    )}
                </NavLink>

            </div>
        </header>
    )
}

export default Header