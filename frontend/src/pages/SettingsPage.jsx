import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteUser, getUser, resetAllProgress, saveUser } from "../api";

export default function SettingsPage() {
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [dailyGoal, setDailyGoal] = useState("5");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingAction, setProcessingAction] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadUser() {
      setLoading(true);
      setError("");
      try {
        const userData = await getUser();
        if (!active) return;
        if (userData) {
          setUserId(userData.user_id);
          setUserName(userData.user_name);
          setExamDate(userData.exam_date);
          setDailyGoal(String(userData.daily_goal));
        }
      } catch (err) {
        if (!active) return;
        setError(err.message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUser();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const trimmedName = userName.trim();
    if (!trimmedName) {
      setError("利用者名を入力してください。");
      return;
    }
    if (trimmedName.length > 20) {
      setError("利用者名は20文字以内で入力してください。");
      return;
    }
    if (!examDate) {
      setError("受検予定日を選択してください。");
      return;
    }
    const parsedGoal = Number(dailyGoal);
    if (
      dailyGoal.trim() === "" ||
      !Number.isInteger(parsedGoal) ||
      parsedGoal < 1 ||
      parsedGoal > 50
    ) {
      setError("1日の目標学習数は1〜50の整数で入力してください。");
      return;
    }

    setSaving(true);
    try {
      const saved = await saveUser({
        user_name: trimmedName,
        exam_date: examDate,
        daily_goal: parsedGoal,
      });
      setUserId(saved.user_id);
      setUserName(saved.user_name);
      setExamDate(saved.exam_date);
      setDailyGoal(String(saved.daily_goal));
      setSuccess(
        userId
          ? "学習計画を更新しました。"
          : "利用者・学習計画を登録しました。",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleResetProgress() {
    setError("");
    setSuccess("");
    const ok = window.confirm(
      "全カードのステータスを「未学習」、挑戦回数・正解回数を 0 回にリセットします。よろしいですか？",
    );
    if (!ok) return;

    setProcessingAction(true);
    try {
      const result = await resetAllProgress();
      setSuccess(result.message || "全カードの進捗をリセットしました。");
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingAction(false);
    }
  }

  async function handleDeleteUser() {
    if (!userId) return;
    setError("");
    setSuccess("");
    const ok = window.confirm(
      "登録されている利用者・学習計画を削除します。よろしいですか？（学習カードは残ります）",
    );
    if (!ok) return;

    setProcessingAction(true);
    try {
      const result = await deleteUser(userId);
      setUserId(null);
      setUserName("");
      setExamDate("");
      setDailyGoal("5");
      setSuccess(result.message || "利用者・計画情報を削除しました。");
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingAction(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">学習計画・設定</h1>
      <p className="page-subtitle">
        利用者名・受検予定日・1日の目標枚数を設定し、必要に応じて進捗リセットを行います。
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="card">読み込み中...</div>
      ) : (
        <>
          <section className="card">
            <h2 className="card-title">
              {userId ? "利用者・学習計画の編集" : "利用者・学習計画の新規登録"}
            </h2>
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="userName">
                  利用者名（必須・20文字以内）
                </label>
                <input
                  id="userName"
                  type="text"
                  className="form-input"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="例：学習者"
                  maxLength={20}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="examDate">
                  受検予定日（必須）
                </label>
                <input
                  id="examDate"
                  type="date"
                  className="form-input"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dailyGoal">
                  1日の目標学習数（必須・1〜50）
                </label>
                <input
                  id="dailyGoal"
                  type="number"
                  className="form-input"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(e.target.value)}
                  min={1}
                  max={50}
                />
                <div className="form-hint">
                  1日に取り組みたいカード枚数を整数で入力してください。
                </div>
              </div>

              <div className="btn-row">
                <button type="submit" className="btn" disabled={saving}>
                  {saving ? "保存中..." : userId ? "更新する" : "登録する"}
                </button>
                <Link to="/top" className="btn btn-secondary">
                  ダッシュボードへ戻る
                </Link>
              </div>
            </form>
          </section>

          <section className="card danger-zone">
            <h2 className="card-title">データの管理・リセット</h2>

            <div className="danger-zone-item">
              <div>
                <strong>全カードの学習進捗をリセット</strong>
                <div className="form-hint">
                  カード自体は残し、ステータス・挑戦回数・正解回数だけを初期状態に戻します。
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={processingAction}
                onClick={handleResetProgress}
              >
                進捗をリセット
              </button>
            </div>

            {userId && (
              <div className="danger-zone-item">
                <div>
                  <strong>利用者・学習計画を削除</strong>
                  <div className="form-hint">
                    名前・受検予定日・目標枚数の登録を削除します。
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={processingAction}
                  onClick={handleDeleteUser}
                >
                  計画を削除
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
