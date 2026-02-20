import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

const DashboardLayout = () => {
    return <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex flex-1">
            <Sidebar />
            <Outlet />
        </main>
    </div >
}

export default DashboardLayout;
