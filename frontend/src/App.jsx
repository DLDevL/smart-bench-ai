import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import RecommendationPage from "./pages/RecommendationPage";
import ComparePage from "./pages/ComparePage";
import StatsPage from "./pages/StatsPage";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-950 font-sans">
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/:matchId" element={<DashboardPage />} />
          <Route path="/recommendation" element={<RecommendationPage />} />
          <Route path="/recommendation/:matchId" element={<RecommendationPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/compare/:matchId" element={<ComparePage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/stats/:matchId" element={<StatsPage />} />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  );
}


