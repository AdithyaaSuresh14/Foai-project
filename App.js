import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import Upload from './components/Upload'; // Import the new Upload component
import './App.css'; // Keep App.css for global body styles if any

function App() {
  return (
    <Router>
      {/* Removed auth-form-container here as each page (Login, Signup, Dashboard, Upload) will manage its own main container styling. */}
      <div> 
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<Upload />} /> {/* Add the new route for the Upload page */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;