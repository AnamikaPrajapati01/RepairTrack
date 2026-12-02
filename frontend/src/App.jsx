
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import TrackRepair from "./pages/TrackRepair";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import StaffDashboard from "./pages/StaffDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/track" element={<TrackRepair />} />

        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/staff-dashboard" element={<StaffDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
