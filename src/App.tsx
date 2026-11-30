import OpportunitiesPage from "./pages/OpportunitiesPage";
import MapPage from "./pages/MapPage";
import SavedPage from "./pages/SavedPage";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import AuthPage from "./pages/AuthPage";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<OpportunitiesPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/login" element={<AuthPage />} />
      </Routes>
    </>
  );
}

export default App;
