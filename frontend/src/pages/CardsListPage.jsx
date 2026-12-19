import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { deleteCard, getCards, getCategories } from "../api";

function getStatusBadgeClass(status) {
  if (status === "習得済") return "badge badge-mastered";
  if (status === "苦手") return "badge badge-struggling";
  return "badge badge-unlearned";
}

export default function CardsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const activeKeyword = searchParams.get("keyword") || "";
  const activeCategoryId = searchParams.get("category_id") || "";
  const activeStatus = searchParams.get("status") || "";

  const [keywordInput, setKeywordInput] = useState(activeKeyword);
  const [categoryInput, setCategoryInput] = useState(activeCategoryId);
  const [statusInput, setStatusInput] = useState(activeStatus);

  const [categories, setCategories] = useState([]);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");
  const [reloadKey, setReloadKey] = useState(0);

  // URLパラメータが変わったら入力欄も同期する（ヘッダーやダッシュボードからの遷移対応）
  useEffect(() => {
    setKeywordInput(activeKeyword);
    setCategoryInput(activeCategoryId);
    setStatusInput(activeStatus);
  }, [activeKeyword, activeCategoryId, activeStatus]);

  // カテゴリ一覧は最初に1回だけ取得する
  useEffect(() => {
    let active = true;
    getCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        // カード一覧取得側のエラー表示に集約する
      });
    return () => {
      active = false;
    };
  }, []);

  // 絞り込み条件が変わるたびにAPIからカード一覧を取得する
  useEffect(() => {
    let active = true;

    async function loadCards() {
      setLoading(true);
      setError("");
      try {
        const data = await getCards({
          keyword: activeKeyword,
          category_id: activeCategoryId,
          status: activeStatus,
        });
        if (!active) return;
        setCards(data);
      } catch (err) {
        if (!active) return;
        setError(err.message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCards();
    return () => {
      active = false;
    };
  }, [activeKeyword, activeCategoryId, activeStatus, reloadKey]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    setSuccess("");
    const next = {};
    if (keywordInput.trim() !== "") next.keyword = keywordInput.trim();
    if (categoryInput !== "") next.category_id = categoryInput;
    if (statusInput !== "") next.status = statusInput;
    setSearchParams(next);
  }

  function handleClearFilters() {
    setSuccess("");
    setKeywordInput("");
    setCategoryInput("");
    setStatusInput("");
    setSearchParams({});
  }

  async function handleDelete(card) {
    setError("");
    setSuccess("");
    const ok = window.confirm(
      `カード ID ${card.card_id} を削除しますか？この操作は元に戻せません。`,
    );
    if (!ok) return;

    setDeletingId(card.card_id);
    try {
      const result = await deleteCard(card.card_id);
      setCards((prev) => prev.filter((item) => item.card_id !== card.card_id));
      setSuccess(result.message || "学習カードを削除しました。");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const hasFilters = Boolean(activeKeyword || activeCategoryId || activeStatus);

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "12px",
          marginBottom: "14px",
        }}
      >
        <div>
          <h1 className="page-title">カード一覧・検索</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            キーワード・カテゴリ・ステータスで絞り込み、演習や編集へ進めます。
          </p>
        </div>
        <Link to="/cards/new" className="btn">
          ＋ 新規カードを登録
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <div>{error}</div>
          <div style={{ marginTop: "10px" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              再読み込み
            </button>
          </div>
        </div>
      )}

      {success && <div className="alert alert-success">{success}</div>}

      <section className="card">
        <form onSubmit={handleSearchSubmit}>
          <div className="search-grid">
            <div>
              <label className="form-label" htmlFor="searchKeyword">
                キーワード（英語・日本語・解説）
              </label>
              <input
                id="searchKeyword"
                type="text"
                className="form-input"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                placeholder="例：expect / 箇条書き / 接続詞"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="searchCategory">
                カテゴリ
              </label>
              <select
                id="searchCategory"
                className="form-select"
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
              >
                <option value="">すべて</option>
                {categories.map((cat) => (
                  <option key={cat.category_id} value={String(cat.category_id)}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="searchStatus">
                ステータス
              </label>
              <select
                id="searchStatus"
                className="form-select"
                value={statusInput}
                onChange={(e) => setStatusInput(e.target.value)}
              >
                <option value="">すべて</option>
                <option value="未学習">未学習</option>
                <option value="習得済">習得済</option>
                <option value="苦手">苦手</option>
              </select>
            </div>
          </div>

          <div className="btn-row">
            <button type="submit" className="btn">
              検索する
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClearFilters}
              disabled={
                !hasFilters && !keywordInput && !categoryInput && !statusInput
              }
            >
              条件をクリア
            </button>
          </div>
        </form>
      </section>

      {loading ? (
        <div className="card">読み込み中...</div>
      ) : !error ? (
        <>
          <div
            style={{
              marginBottom: "12px",
              color: "#64748b",
              fontSize: "0.92rem",
            }}
          >
            該当件数：<strong>{cards.length} 件</strong>
            {hasFilters ? "（絞り込み中）" : ""}
          </div>

          {cards.length === 0 ? (
            <div className="card">
              <p style={{ margin: "0 0 12px" }}>
                条件に一致する学習カードが見つかりませんでした。
              </p>
              <div className="btn-row">
                {hasFilters && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleClearFilters}
                  >
                    すべてのカードを表示
                  </button>
                )}
                <Link to="/cards/new" className="btn">
                  新規カードを登録する
                </Link>
              </div>
            </div>
          ) : (
            <div className="card-list">
              {cards.map((card) => (
                <article key={card.card_id} className="card-item">
                  <div className="card-item-header">
                    <div className="card-item-badges">
                      <span className="card-item-meta">ID: {card.card_id}</span>
                      <span className="badge badge-category">
                        {card.category_name}
                      </span>
                      <span className={getStatusBadgeClass(card.status)}>
                        {card.status}
                      </span>
                      {!card.quiz_question && (
                        <span className="badge badge-unlearned">
                          問題未設定
                        </span>
                      )}
                    </div>
                    <div className="card-item-meta">
                      挑戦 {card.attempt_count}回 ／ 正解 {card.correct_count}回
                    </div>
                  </div>

                  <p className="card-item-en">{card.english_text}</p>
                  <p className="card-item-ja">{card.japanese_text}</p>

                  <div className="card-item-footer">
                    <Link
                      to={`/cards/${card.card_id}/study`}
                      className="btn btn-sm"
                    >
                      学習・演習する
                    </Link>
                    <div className="btn-row">
                      <Link
                        to={`/cards/${card.card_id}/edit`}
                        className="btn btn-secondary btn-sm"
                      >
                        編集
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={deletingId === card.card_id}
                        onClick={() => handleDelete(card)}
                      >
                        {deletingId === card.card_id ? "削除中..." : "削除"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
