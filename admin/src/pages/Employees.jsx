import { useAuth } from '../contexts/AuthContext';

const Employees = () => {
    const { user } = useAuth();

    return (
        <section className="w-full flex-1 p-6 lg:p-8 overflow-y-auto h-[calc(100vh-80px)]">
            
        </section>
    );
};

export default Employees;
