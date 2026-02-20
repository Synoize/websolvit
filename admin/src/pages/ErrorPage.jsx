import { AlertCircle, Home, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const ErrorPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md text-center">
                <div className="w-20 h-20 bg-secondary-light/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertCircle className="w-10 h-10 text-secondary-dark" />
                </div>
                <h1 className="text-4xl font-bold text-black-dark mb-2">404</h1>
                <h2 className="text-xl font-semibold text-black-light mb-4">Page Not Found</h2>
                <p className="text-white-light mb-8">
                    The page you're looking for doesn't exist or has been moved.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                        onClick={() => navigate(-1)}
                        className="group flex items-center justify-center gap-2 px-4 py-2 border border-secondary-dark text-secondary-dark rounded-lg text-sm font-medium hover:bg-secondary-dark/90 hover:text-white transition-colors cursor-pointer"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:transform transition-all group-hover:-translate-x-1 ease-in-out" />
                        Go Back
                    </button>
                    <Link
                        to="/dashboard"
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-secondary-dark/90 text-white rounded-lg text-sm font-medium hover:bg-secondary-dark transition-colors"
                    >
                        <Home className="w-4 h-4" />
                        Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ErrorPage;