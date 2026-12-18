import { Link, NavLink } from "react-router-dom";

export default function Header() {
  const getLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/top" className="brand-link">
          検索品質評価 学習伴走アプリ
        </Link>
        <nav className="nav-links" aria-label="メインナビゲーション">
          <NavLink to="/top" className={getLinkClass}>
            ダッシュボード
          </NavLink>
          <NavLink to="/cards" end className={getLinkClass}>
            カード一覧
          </NavLink>
          <NavLink to="/cards/new" className={getLinkClass}>
            新規登録
          </NavLink>
          <NavLink to="/settings" className={getLinkClass}>
            設定
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
