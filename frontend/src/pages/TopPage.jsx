import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCards, getCategories, getUser } from "../api";

function getDaysRemaining(dateString) {
  if (!dateString) return null;
  const parts = dateString.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  const target = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export default function TopPage() {
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError("");
      try {
        const [userData, categoryData, cardData] = await Promise.all([
          getUser(),
          getCategories(),
          getCards(),
        ]);
        if (!active) return;
        setUser(userData);
        setCategories(categoryData);
        setCards(cardData);
      } catch (err) {
        if (!active) return;
        setError(err.message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const totalCount = cards.length;
  const masteredCount = cards.filter((c) => c.status === "習得済").length;
  const strugglingCount = cards.filter((c) => c.status === "苦手").length;
  const unlearnedCount = cards.filter((c) => c.status === "未学習").length;
  const masteredRate =
    totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  const daysRemaining = user ? getDaysRemaining(user.exam_date) : null;

  return (
    <div>
      <h1 className="page-title">ダッシュボード</h1>
      <p className="page-subtitle">
        受検計画とカード全体の学習状況を確認できます。
      </p>

      {error && (
        <div className="alert alert-error">
          <div>{error}</div>
          <div style={{ marginTop: "10px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              再読み込み
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="card">読み込み中...</div>
      ) : !error ? (
        <>
          {user ? (
            <section className="card">
              <div className="plan-banner">
                <div>
                  <h2 className="card-title" style={{ marginBottom: "4px" }}>
                    {user.user_name} さんの学習計画
                  </h2>
                  <div style={{ color: "#64748b", fontSize: "0.94rem" }}>
                    受検予定日：{user.exam_date} ／ 1日の目標：{user.daily_goal}{" "}
                    枚
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  {daysRemaining !== null && (
                    <div className="plan-countdown">
                      {daysRemaining > 0
                        ? `あと ${daysRemaining} 日`
                        : daysRemaining === 0
                          ? "今日が受検予定日"
                          : `予定日から ${Math.abs(daysRemaining)} 日経過`}
                    </div>
                  )}
                  <Link to="/settings" style={{ fontSize: "0.88rem" }}>
                    計画を変更する
                  </Link>
                </div>
              </div>
            </section>
          ) : (
            <section className="alert alert-info">
              <div style={{ marginBottom: "10px" }}>
                まだ利用者・受検計画が登録されていません。名前・受検予定日・1日の目標を登録すると、ここにカウントダウンが表示されます。
              </div>
              <Link to="/settings" className="btn">
                学習計画を登録する
              </Link>
            </section>
          )}

          <section className="grid-stats">
            <div className="stat-card">
              <div className="stat-label">全カード数</div>
              <div className="stat-value">{totalCount}</div>
              <div className="stat-sub">登録済み</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">習得済</div>
              <div className="stat-value" style={{ color: "#15803d" }}>
                {masteredCount}
              </div>
              <div className="stat-sub">習得率 {masteredRate}%</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">苦手</div>
              <div className="stat-value" style={{ color: "#dc2626" }}>
                {strugglingCount}
              </div>
              <div className="stat-sub">不正解2回以上</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">未学習</div>
              <div className="stat-value" style={{ color: "#475569" }}>
                {unlearnedCount}
              </div>
              <div className="stat-sub">これから挑戦</div>
            </div>
          </section>

          <section className="card">
            <h2 className="card-title">全体の進捗</h2>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${masteredRate}%` }}
              />
            </div>
            <div style={{ fontSize: "0.9rem", color: "#64748b" }}>
              {masteredCount} / {totalCount} 枚 習得済（{masteredRate}%）
            </div>
            <div className="btn-row" style={{ marginTop: "16px" }}>
              <Link to="/cards" className="btn">
                カード一覧・検索へ
              </Link>
              <Link to="/cards?status=苦手" className="btn btn-secondary">
                苦手カードを復習（{strugglingCount}）
              </Link>
              <Link to="/cards/new" className="btn btn-secondary">
                新規カードを登録
              </Link>
            </div>
          </section>

          <section className="card">
            <h2 className="card-title">カテゴリ別の状況</h2>
            {categories.length === 0 ? (
              <p style={{ color: "#64748b", margin: 0 }}>
                カテゴリがありません。
              </p>
            ) : (
              <div className="grid-categories">
                {categories.map((cat) => {
                  const catCards = cards.filter(
                    (c) => c.category_id === cat.category_id,
                  );
                  const catMastered = catCards.filter(
                    (c) => c.status === "習得済",
                  ).length;
                  const catStruggling = catCards.filter(
                    (c) => c.status === "苦手",
                  ).length;
                  return (
                    <div key={cat.category_id} className="category-box">
                      <div className="category-name">{cat.category_name}</div>
                      <div className="category-meta">
                        習得済 {catMastered} / {catCards.length} 枚
                        <br />
                        苦手 {catStruggling} 枚
                      </div>
                      <Link to={`/cards?category_id=${cat.category_id}`}>
                        このカテゴリを見る →
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
