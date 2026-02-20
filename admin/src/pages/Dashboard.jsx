import { useAuth } from "../contexts/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <section className="w-full flex-1 p-6 lg:p-8 overflow-y-auto h-[calc(100vh-80px)]">
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-black-dark mb-1">
          Welcome back, {user?.firstName || user?.username}!
        </h2>
        <p className="text-white-light">This is your admin dashboard. Manage your application from here.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white-dark rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-white-light uppercase tracking-wider mb-3">Total Users</h3>
          <p className="text-3xl font-bold text-black-dark">--</p>
        </div>
        <div className="bg-white-dark rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-white-light uppercase tracking-wider mb-3">Active Sessions</h3>
          <p className="text-3xl font-bold text-black-dark">--</p>
        </div>
        <div className="bg-white-dark rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-white-light uppercase tracking-wider mb-3">System Status</h3>
          <p className="text-3xl font-bold" style={{ color: 'var(--secondary-light)' }}>Online</p>
        </div>
      </div>

    </section>
  );
};

export default Dashboard;
