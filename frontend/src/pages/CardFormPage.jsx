import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createCard, getCardById, getCategories, updateCard } from "../api";

export default function CardFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [englishText, setEnglishText] = useState("");
  const [japaneseText, setJapaneseText] = useState("");
  const [wordGrammarNote, setWordGrammarNote] = useState("");
  const [quizQuestion, setQuizQuestion] = useState("");
  const [quizAnswer, setQuizAnswer] = useState("");
  const [status, setStatus] = useState("未学習");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setSuccess("");
    setNotFound(false);

    async function loadFormData() {
      try {
        const categoryData = await getCategories();
        if (!active) return;
        setCategories(categoryData);

        if (isEdit) {
          const cardData = await getCardById(id);
          if (!active) return;
          setCategoryId(String(cardData.category_id));
          setEnglishText(cardData.english_text ?? "");
          setJapaneseText(cardData.japanese_text ?? "");
          setWordGrammarNote(cardData.word_grammar_note ?? "");
          setQuizQuestion(cardData.quiz_question ?? "");
          setQuizAnswer(cardData.quiz_answer ?? "");
          setStatus(cardData.status ?? "未学習");
        } else {
          // 編集画面から新規登録へ切り替えたときも入力欄をリセットする
          setCategoryId(
            categoryData.length > 0 ? String(categoryData[0].category_id) : "",
          );
          setEnglishText("");
          setJapaneseText("");
          setWordGrammarNote("");
          setQuizQuestion("");
          setQuizAnswer("");
          setStatus("未学習");
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 404) {
          setNotFound(true);
          setError("編集対象の学習カードが見つかりませんでした。");
        } else {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFormData();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!categoryId) {
      setError("カテゴリを選択してください。");
      return;
    }
    const trimmedEn = englishText.trim();
    const trimmedJa = japaneseText.trim();
    const trimmedNote = wordGrammarNote.trim();
    const trimmedQuestion = quizQuestion.trim();
    const trimmedAnswer = quizAnswer.trim();

    if (!trimmedEn) {
      setError("英語原文を入力してください。");
      return;
    }
    if (trimmedEn.length > 1000) {
      setError("英語原文は1000文字以内で入力してください。");
      return;
    }
    if (!trimmedJa) {
      setError("日本語訳を入力してください。");
      return;
    }
    if (trimmedJa.length > 1000) {
      setError("日本語訳は1000文字以内で入力してください。");
      return;
    }
    if (trimmedNote.length > 1000) {
      setError("単語・文法解説は1000文字以内で入力してください。");
      return;
    }
    if (trimmedQuestion.length > 500) {
      setError("練習問題は500文字以内で入力してください。");
      return;
    }
    if (trimmedAnswer.length > 200) {
      setError("正解は200文字以内で入力してください。");
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        const updated = await updateCard(id, {
          card_id: Number(id),
          category_id: Number(categoryId),
          english_text: trimmedEn,
          japanese_text: trimmedJa,
          word_grammar_note: trimmedNote,
          quiz_question: trimmedQuestion,
          quiz_answer: trimmedAnswer,
          status,
        });
        setCategoryId(String(updated.category_id));
        setEnglishText(updated.english_text ?? "");
        setJapaneseText(updated.japanese_text ?? "");
        setWordGrammarNote(updated.word_grammar_note ?? "");
        setQuizQuestion(updated.quiz_question ?? "");
        setQuizAnswer(updated.quiz_answer ?? "");
        setStatus(updated.status ?? "未学習");
        setSuccess("学習カードを更新しました。");
      } else {
        await createCard({
          category_id: Number(categoryId),
          english_text: trimmedEn,
          japanese_text: trimmedJa,
          word_grammar_note: trimmedNote,
          quiz_question: trimmedQuestion,
          quiz_answer: trimmedAnswer,
        });
        navigate("/cards", {
          state: { message: "学習カードを新規登録しました。" },
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const trimmedForLink = englishText.trim();
  const googleTranslateUrl = trimmedForLink
    ? `https://translate.google.com/?sl=en&tl=ja&text=${encodeURIComponent(trimmedForLink)}&op=translate`
    : "";
  const deepLUrl = trimmedForLink
    ? `https://www.deepl.com/translator#en/ja/${encodeURIComponent(trimmedForLink)}`
    : "";

  return (
    <div>
      <h1 className="page-title">
        {isEdit ? `学習カードの編集（ID: ${id}）` : "学習カードの新規登録"}
      </h1>
      <p className="page-subtitle">
        英語原文と日本語訳は必須です。単語・文法解説や練習問題は後からでも追加・編集できます。
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {success && (
        <div className="alert alert-success">
          <div>{success}</div>
          {isEdit && (
            <div className="btn-row" style={{ marginTop: "10px" }}>
              <Link to={`/cards/${id}/study`} className="btn btn-sm">
                学習画面で確認する
              </Link>
              <Link to="/cards" className="btn btn-secondary btn-sm">
                カード一覧へ戻る
              </Link>
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="card">読み込み中...</div>
      ) : notFound ? (
        <div className="card">
          <Link to="/cards" className="btn btn-secondary">
            カード一覧へ戻る
          </Link>
        </div>
      ) : (
        <section className="card">
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="categoryId">
                カテゴリ（必須）
              </label>
              <select
                id="categoryId"
                className="form-select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">選択してください</option>
                {categories.map((cat) => (
                  <option key={cat.category_id} value={String(cat.category_id)}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="englishText">
                英語原文（必須・1000文字以内）
              </label>
              <textarea
                id="englishText"
                rows={4}
                className="form-textarea form-textarea-full"
                value={englishText}
                onChange={(e) => setEnglishText(e.target.value)}
                placeholder="例：Always verify whether the page is up to date."
                maxLength={1000}
              />
              <div className="char-count">{englishText.length} / 1000 文字</div>
              {trimmedForLink && (
                <div className="external-links">
                  <span className="form-hint" style={{ marginTop: 0 }}>
                    下書き翻訳チェック：
                  </span>
                  <a
                    href={googleTranslateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="external-link-chip"
                  >
                    Google翻訳 ↗
                  </a>
                  <a
                    href={deepLUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="external-link-chip"
                  >
                    DeepL ↗
                  </a>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="japaneseText">
                日本語訳（必須・1000文字以内）
              </label>
              <textarea
                id="japaneseText"
                rows={4}
                className="form-textarea form-textarea-full"
                value={japaneseText}
                onChange={(e) => setJapaneseText(e.target.value)}
                placeholder="例：ページが最新かどうかを必ず確認すること。"
                maxLength={1000}
              />
              <div className="char-count">
                {japaneseText.length} / 1000 文字
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="wordGrammarNote">
                単語・文法解説（任意・1000文字以内）
              </label>
              <textarea
                id="wordGrammarNote"
                rows={3}
                className="form-textarea form-textarea-full"
                value={wordGrammarNote}
                onChange={(e) => setWordGrammarNote(e.target.value)}
                placeholder="例：verify = 確認する / whether = ～かどうか"
                maxLength={1000}
              />
              <div className="char-count">
                {wordGrammarNote.length} / 1000 文字
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quizQuestion">
                練習問題（任意・500文字以内）
              </label>
              <textarea
                id="quizQuestion"
                rows={2}
                className="form-textarea form-textarea-full"
                value={quizQuestion}
                onChange={(e) => setQuizQuestion(e.target.value)}
                placeholder="空欄のまま登録すると「問題未設定」として表示されます"
                maxLength={500}
              />
              <div className="char-count">{quizQuestion.length} / 500 文字</div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quizAnswer">
                練習問題の正解・解答例（任意・200文字以内）
              </label>
              <input
                id="quizAnswer"
                type="text"
                className="form-input"
                value={quizAnswer}
                onChange={(e) => setQuizAnswer(e.target.value)}
                placeholder="例：確認する"
                maxLength={200}
              />
              <div className="char-count">{quizAnswer.length} / 200 文字</div>
            </div>

            {isEdit && (
              <div className="form-group">
                <label className="form-label" htmlFor="cardStatus">
                  学習ステータス
                </label>
                <select
                  id="cardStatus"
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="未学習">未学習</option>
                  <option value="習得済">習得済</option>
                  <option value="苦手">苦手</option>
                </select>
                <div className="form-hint">
                  演習の結果によらず、手動でステータスを変更したい場合に使います。
                </div>
              </div>
            )}

            <div className="btn-row">
              <button type="submit" className="btn" disabled={saving}>
                {saving
                  ? "保存中..."
                  : isEdit
                    ? "変更を保存する"
                    : "カードを登録する"}
              </button>
              <Link
                to={isEdit ? `/cards/${id}/study` : "/cards"}
                className="btn btn-secondary"
              >
                キャンセル
              </Link>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
