import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Register from "./components/auth/Register";
import Login from "./components/auth/Login";
import Home from "./Pages/Home";
import Dashboard from "./Pages/Dashboard";
import PrivateRoute from "./components/layout/PrivateRoute";
import Navbar from "./components/layout/Navbar";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <Routes>
          {/* <Route path="/" element={<Home />} /> */}
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Register />} />
          {/* Old / guessable addresses */}
          <Route path="/register" element={<Navigate to="/signup" replace />} />
          <Route path="/login" element={<Navigate to="/" replace />} />

          {/* Protected route */}
          <Route element={<PrivateRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
        </Routes>
      </div>
    </Router>
  );
}

export default App;
