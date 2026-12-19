import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import CardFormPage from "./pages/CardFormPage";
import CardsListPage from "./pages/CardsListPage";
import SettingsPage from "./pages/SettingsPage";
import StudyPage from "./pages/StudyPage";
import TopPage from "./pages/TopPage";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <main className="page-container">
          <Routes>
            <Route path="/" element={<Navigate to="/top" replace />} />
            <Route path="/top" element={<TopPage />} />
            <Route path="/cards" element={<CardsListPage />} />
            <Route path="/cards/new" element={<CardFormPage />} />
            <Route path="/cards/:id/study" element={<StudyPage />} />
            <Route path="/cards/:id/edit" element={<CardFormPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/top" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
