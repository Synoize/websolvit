import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './index.css';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorPage from './pages/ErrorPage';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Settings from './pages/Settings';
import DashboardLayout from './layouts/DashboardLayout';
import Profile from './pages/Profile';
import Employees from './pages/Employees';
import Pages from './pages/Pages';
import PageLayout from './layouts/PageLayout';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<ErrorPage />} />

        <Route element={<DashboardLayout />}>

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/pages" element={<PageLayout />}>
            <Route
              path="list"
              element={
                <ProtectedRoute>
                  <Pages />
                </ProtectedRoute>
              } />
            <Route
              path="new"
              element={
                <ProtectedRoute>
                  <Pages />
                </ProtectedRoute>
              } />
            <Route
              path=":slug"
              element={
                <ProtectedRoute>
                  <Pages />
                </ProtectedRoute>
              } />
          </Route>


          <Route
            path="/employees"
            element={
              <ProtectedRoute>
                <Employees />
              </ProtectedRoute>
            }
          />
          <Route
            path="/clients"
            element={
              <ProtectedRoute>
                <Clients />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
        </Route>

      </Routes>
    </Router>
  );
}

export default App;
