
import { BrowserRouter, Routes, Route } from "react-router-dom";
import TrackRepair from "./pages/TrackRepair";
import Auth from "./pages/Auth";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TrackRepair />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
