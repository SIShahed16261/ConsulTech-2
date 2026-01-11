import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Navbar from './components/common/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ExpertList from './pages/ExpertList';
import BookingPage from './pages/BookingPage';
import BookingDetails from './pages/BookingDetails';

import MeetingRoom from './pages/MeetingRoom';
import Feedback from './pages/Feedback';
import LearnerDashboard from './pages/Dashboard';
import ExpertDashboard from './pages/ExpertDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ReviewsPage from './pages/ReviewsPage';


// Protected Route Component (Simple version)
const ProtectedRoute = ({ children, allowedRoles }) => {
  // In real app, check user from context
  // For now we trust the flow, or we could add useAuth check here
  return children;
};

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <Router>
          <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                <Route path="/experts" element={<ExpertList />} />
                <Route path="/book/:expertId" element={<BookingPage />} />
                <Route path="/booking/:bookingId" element={<BookingDetails />} />
                <Route path="/meeting/:bookingId" element={<MeetingRoom />} />
                <Route path="/feedback/:bookingId" element={<Feedback />} />

                {/* Role-based Dashboards */}
                <Route path="/dashboard" element={<LearnerDashboard />} />
                <Route path="/expert/dashboard" element={<ExpertDashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/reviews" element={<ReviewsPage />} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </Router>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
