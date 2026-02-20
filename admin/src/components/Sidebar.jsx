import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Laptop,
  Users,
  Settings,
  UserCircle,
  AppWindow,
  ChevronLeft,
  UserLock,
  ChevronDown,
  ChevronRight,
  FileCode,
  FileText,
  Plus
} from "lucide-react";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [isWebsiteOpen, setIsWebsiteOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: "/employees", label: "Employees", icon: UserLock },
    { path: "/clients", label: "Clients", icon: Users },
    { path: "/profile", label: "Profile", icon: UserCircle },
    { path: "/settings", label: "Settings", icon: Settings },
  ];

  const websitePages = [
    { path: "/pages/list", label: "All Pages", icon: Laptop },
    { path: "/pages/new", label: "New Page", icon: Plus },
  ];

  const isWebsiteActive = location.pathname.startsWith("/website");

  return (
    <aside
      className={`${isOpen ? "w-60" : "w-16"
        } bg-white-dark border-r border-white-light py-1 
      h-[calc(100vh-80px)] `}
    >
      {/* Toggle Button */}
      <div className="flex justify-start items-center h-14 p-4 mb-2 bg-secondary-dark">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex justify-between text-white transition cursor-pointer"
        >
          {isOpen ? (
            <div className="w-full flex justify-between items-center">
              <span className="flex items-center gap-3 ">
                <AppWindow className="w-5 h-5 shrink-0" /> Dashboard
              </span>
              <ChevronLeft className="w-4 h-4 shrink-0" />
            </div>
          ) : (
            <AppWindow className="w-5 h-5 shrink-0 hover:text-white-light" />
          )}
        </button>
      </div>

      <nav className="h-[calc(100vh-160px)] overflow-y-auto transition-all duration-300 ease-in-out">
        <ul className="space-y-1">
          {/* Page Management */}
          {isOpen && (
            <li className="px-4 py-2 text-xs font-semibold text-white-light uppercase tracking-wider">
              Pages
            </li>
          )}
          {websitePages.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 transition-colors ${isActive
                      ? "bg-secondary-light/20 text-secondary-dark border-r-4 border-secondary-dark"
                      : "text-white-light hover:bg-secondary-light/10 hover:text-black-light"
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {isOpen && <span className="text-nowrap">{item.label}</span>}
                </NavLink>
              </li>
            );
          })}

          {isOpen && (
            <li className="px-4 py-2 text-xs font-semibold text-white-light uppercase tracking-wider mt-4">
              Management
            </li>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 transition-colors ${isActive
                      ? "bg-secondary-light/20 text-secondary-dark border-r-4 border-secondary-dark"
                      : "text-white-light hover:bg-secondary-light/10 hover:text-black-light"
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" />

                  {/* Hide text when collapsed */}
                  {isOpen && (
                    <span className="text-nowrap">
                      {item.label}
                    </span>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
