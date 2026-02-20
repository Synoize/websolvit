import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import MainLoader from './MainLoader';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-80px)] w-full flex flex-col items-center justify-center gap-4">
        <MainLoader/>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
