import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import SettingsPage from "./pages/SettingsPage";
import TopPage from "./pages/TopPage";

function PlaceholderPage({ title }) {
  return (
    <div className="card">
      <h1 className="page-title">{title}</h1>
      <p className="page-subtitle">この画面は次の Step 5-3 で作成します。</p>
      <Link to="/top" className="btn btn-secondary">
        ダッシュボードへ戻る
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <main className="page-container">
          <Routes>
            <Route path="/" element={<Navigate to="/top" replace />} />
            <Route path="/top" element={<TopPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route
              path="/cards"
              element={<PlaceholderPage title="カード一覧・検索" />}
            />
            <Route
              path="/cards/new"
              element={<PlaceholderPage title="学習カード新規登録" />}
            />
            <Route
              path="/cards/:id/study"
              element={<PlaceholderPage title="学習・演習画面" />}
            />
            <Route
              path="/cards/:id/edit"
              element={<PlaceholderPage title="学習カード編集" />}
            />
            <Route path="*" element={<Navigate to="/top" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
