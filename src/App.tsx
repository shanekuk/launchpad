import OpportunitiesPage from "./pages/OpportunitiesPage";
import MapPage from "./pages/MapPage";
import SavedPage from "./pages/SavedPage";
import { Routes, Route, Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import AuthPage from "./pages/AuthPage";
import Filters from "./filters/filters";

function WithNavbar(){
  return(
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

function App() {
  return (
    <>
      <Routes>
        <Route element={<WithNavbar />}>
          <Route path="/" element={<OpportunitiesPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/saved" element={<SavedPage />} />
        </Route>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/search" element={<Filters />} />
      </Routes>
    </>
  );
}

export default App;
