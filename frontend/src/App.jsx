import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import SendScreen from './components/SendScreen';
import RedeemScreen from './components/RedeemScreen';
import AdminDashboard from './components/AdminDashboard';
import './App.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main className="py-8">
          <Routes>
            <Route path="/" element={<SendScreen />} />
            <Route path="/redeem" element={<RedeemScreen />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
        
        <footer className="bg-white border-t border-gray-200 py-6 mt-12">
          <div className="max-w-6xl mx-auto px-4 text-center text-gray-600">
            <p className="mb-2">3GoodWords - Send cash with secret 3-word codes</p>
            <p className="text-sm">
              Powered by Stripe • Secure • Fast • Simple
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
