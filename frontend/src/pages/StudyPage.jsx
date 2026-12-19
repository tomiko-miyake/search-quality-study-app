import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCardById, getCards, updateCardProgress } from "../api";

function getStatusBadgeClass(status) {
  if (status === "習得済") return "badge badge-mastered";
  if (status === "苦手") return "badge badge-struggling";
  return "badge badge-unlearned";
}

export default function StudyPage() {
  const { id } = useParams();

  const [card, setCard] = useState(null);
  const [allCards, setAllCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const [showTranslation, setShowTranslation] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");

  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;

    // 別のカードへ移動したときに前回の開閉状態・回答をリセットする
    setShowTranslation(false);
    setShowNote(false);
    setShowAnswer(false);
    setUserAnswer("");
    setFeedback(null);
    setError("");
    setNotFound(false);

    async function loadStudyData() {
      setLoading(true);
      try {
        const cardData = await getCardById(id);
        if (!active) return;
        setCard(cardData);

        // 前後のカードへ移動するための一覧取得（失敗しても学習自体は継続可能）
        try {
          const listData = await getCards();
          if (active) setAllCards(listData);
        } catch {
          if (active) setAllCards([]);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 404) {
          setNotFound(true);
          setError("指定された学習カードが見つかりませんでした。");
        } else {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadStudyData();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleJudge(isCorrect) {
    if (!card) return;
    setUpdating(true);
    setError("");
    setFeedback(null);

    try {
      const result = await updateCardProgress(card.card_id, isCorrect);
      setCard((prev) => ({
        ...prev,
        status: result.status,
        attempt_count: result.attempt_count,
        correct_count: result.correct_count,
      }));

      const wrongCount = Math.max(
        0,
        result.attempt_count - result.correct_count,
      );
      if (isCorrect) {
        setFeedback({
          type: "success",
          text: `「習得済」として記録しました（挑戦 ${result.attempt_count}回 ／ 正解 ${result.correct_count}回 ／ 不正解 ${wrongCount}回）。`,
        });
      } else if (result.status === "苦手") {
        setFeedback({
          type: "warning",
          text: `不正解が ${wrongCount}回 になったため「苦手」に更新しました（挑戦 ${result.attempt_count}回 ／ 正解 ${result.correct_count}回）。`,
        });
      } else {
        setFeedback({
          type: "info",
          text: `挑戦回数を記録しました。不正解1回目のため「未学習」のままです（あと1回間違えると「苦手」になります）。`,
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  const currentIndex = allCards.findIndex(
    (item) => String(item.card_id) === String(id),
  );
  const prevCard = currentIndex > 0 ? allCards[currentIndex - 1] : null;
  const nextCard =
    currentIndex >= 0 && currentIndex < allCards.length - 1
      ? allCards[currentIndex + 1]
      : null;

  const wrongCount = card
    ? Math.max(0, card.attempt_count - card.correct_count)
    : 0;

  const googleTranslateUrl = card
    ? `https://translate.google.com/?sl=en&tl=ja&text=${encodeURIComponent(card.english_text)}&op=translate`
    : "";
  const deepLUrl = card
    ? `https://www.deepl.com/translator#en/ja/${encodeURIComponent(card.english_text)}`
    : "";

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "10px",
          marginBottom: "12px",
        }}
      >
        <Link to="/cards" className="btn btn-secondary btn-sm">
          ← カード一覧へ戻る
        </Link>
        {card && (
          <Link
            to={`/cards/${card.card_id}/edit`}
            className="btn btn-secondary btn-sm"
          >
            このカードを編集
          </Link>
        )}
      </div>

      <h1 className="page-title">学習・演習</h1>

      {error && (
        <div className="alert alert-error">
          <div>{error}</div>
          {notFound && (
            <div style={{ marginTop: "10px" }}>
              <Link to="/cards" className="btn btn-secondary btn-sm">
                一覧へ戻る
              </Link>
            </div>
          )}
        </div>
      )}

      {feedback && (
        <div className={`alert alert-${feedback.type}`}>{feedback.text}</div>
      )}

      {loading ? (
        <div className="card">読み込み中...</div>
      ) : card ? (
        <>
          <section className="card">
            <div className="card-item-header">
              <div className="card-item-badges">
                <span className="card-item-meta">ID: {card.card_id}</span>
                <span className="badge badge-category">
                  {card.category_name}
                </span>
                <span className={getStatusBadgeClass(card.status)}>
                  {card.status}
                </span>
              </div>
              <div className="card-item-meta">
                挑戦 {card.attempt_count}回 ／ 正解 {card.correct_count}回 ／
                不正解 {wrongCount}回
              </div>
            </div>

            <h2 className="card-title" style={{ marginTop: "8px" }}>
              英語原文
            </h2>
            <div className="text-block text-block-en">{card.english_text}</div>

            <div className="external-links">
              <span className="form-hint" style={{ marginTop: 0 }}>
                外部翻訳で確認：
              </span>
              <a
                href={googleTranslateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="external-link-chip"
              >
                Google翻訳で開く ↗
              </a>
              <a
                href={deepLUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="external-link-chip"
              >
                DeepLで開く ↗
              </a>
            </div>
          </section>

          <section className="card">
            <h2 className="card-title">対訳・解説の確認</h2>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowTranslation((prev) => !prev)}
              >
                {showTranslation ? "日本語訳を隠す" : "日本語訳を表示"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowNote((prev) => !prev)}
              >
                {showNote ? "単語・文法解説を隠す" : "単語・文法解説を表示"}
              </button>
            </div>

            {showTranslation && (
              <div className="reveal-box">
                <div className="stat-label">日本語訳</div>
                <div>{card.japanese_text}</div>
              </div>
            )}

            {showNote && (
              <div className="reveal-box">
                <div className="stat-label">単語・文法解説</div>
                <div>
                  {card.word_grammar_note
                    ? card.word_grammar_note
                    : "単語・文法解説はまだ登録されていません。"}
                </div>
              </div>
            )}
          </section>

          <section className="card">
            <h2 className="card-title">練習問題</h2>
            {!card.quiz_question ? (
              <div
                className="alert alert-info"
                style={{ marginBottom: "12px" }}
              >
                このカードは <strong>問題未設定</strong> です。必要に応じて{" "}
                <Link to={`/cards/${card.card_id}/edit`}>編集画面</Link>{" "}
                から問題と解答を追加できます。
              </div>
            ) : (
              <div className="quiz-box">
                <div className="stat-label" style={{ color: "#92400e" }}>
                  問題
                </div>
                <div style={{ fontWeight: 600, marginBottom: "12px" }}>
                  {card.quiz_question}
                </div>

                <div className="form-group" style={{ marginBottom: "12px" }}>
                  <label className="form-label" htmlFor="userAnswer">
                    自分の回答メモ（採点前の確認用・保存されません）
                  </label>
                  <input
                    id="userAnswer"
                    type="text"
                    className="form-input"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="ここに入力してから正解を表示できます"
                  />
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowAnswer((prev) => !prev)}
                >
                  {showAnswer ? "正解を隠す" : "正解を表示"}
                </button>

                {showAnswer && (
                  <div
                    className="reveal-box"
                    style={{ backgroundColor: "#ffffff" }}
                  >
                    <div className="stat-label">正解・解答例</div>
                    <div style={{ fontWeight: 600 }}>
                      {card.quiz_answer
                        ? card.quiz_answer
                        : "解答例は未登録です。"}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div style={{ marginTop: "18px" }}>
              <h3
                className="card-title"
                style={{ fontSize: "1rem", marginBottom: "8px" }}
              >
                学習結果を記録する
              </h3>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={updating}
                  onClick={() => handleJudge(true)}
                >
                  {updating ? "記録中..." : "習得済（正解）"}
                </button>
                <button
                  type="button"
                  className="btn btn-warning"
                  disabled={updating}
                  onClick={() => handleJudge(false)}
                >
                  {updating ? "記録中..." : "苦手（もう一回）"}
                </button>
              </div>
              <div className="form-hint" style={{ marginTop: "8px" }}>
                判定ルール（案A）：「習得済（正解）」は正解数＋1で「習得済」になります。「苦手（もう一回）」は挑戦数＋1のみ行い、不正解回数（挑戦−正解）が2回以上になると「苦手」になります。
              </div>
            </div>
          </section>

          <div className="study-nav-row">
            <div>
              {prevCard ? (
                <Link
                  to={`/cards/${prevCard.card_id}/study`}
                  className="btn btn-secondary"
                >
                  ← 前のカード（ID: {prevCard.card_id}）
                </Link>
              ) : (
                <span />
              )}
            </div>
            <div>
              {nextCard && (
                <Link to={`/cards/${nextCard.card_id}/study`} className="btn">
                  次のカード（ID: {nextCard.card_id}） →
                </Link>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
