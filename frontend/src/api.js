const API_BASE = "http://localhost:8080/api";

async function request(path, options = {}) {
  const { headers, ...rest } = options;
  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers: {
        ...(rest.body ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
    });
  } catch {
    throw new Error(
      "サーバーに接続できませんでした。IntelliJ IDEA で BackendApplication が起動しているか確認してください。",
    );
  }

  if (!response.ok) {
    let message = `通信エラーが発生しました（HTTP ${response.status}）`;
    try {
      const errorBody = await response.json();
      if (errorBody && errorBody.message) {
        message = errorBody.message;
      }
    } catch {
      // JSON以外の応答は既定メッセージのままにする
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }
  return response.json();
}

// No.1 利用者・計画取得（未登録の404は null として扱う）
export async function getUser() {
  try {
    return await request("/user");
  } catch (err) {
    if (err.status === 404) {
      return null;
    }
    throw err;
  }
}

// No.2 利用者・計画登録・更新
export function saveUser(payload) {
  return request("/user", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// No.3 利用者・計画削除
export function deleteUser(id) {
  return request(`/user/${id}`, {
    method: "DELETE",
  });
}

// No.4 カテゴリ一覧取得
export function getCategories() {
  return request("/categories");
}

// No.5 学習カード一覧・検索
export function getCards(params = {}) {
  const search = new URLSearchParams();
  if (params.keyword && params.keyword.trim() !== "") {
    search.set("keyword", params.keyword.trim());
  }
  if (
    params.category_id !== undefined &&
    params.category_id !== null &&
    String(params.category_id) !== ""
  ) {
    search.set("category_id", String(params.category_id));
  }
  if (params.status && params.status.trim() !== "") {
    search.set("status", params.status.trim());
  }
  const query = search.toString();
  return request(query ? `/cards?${query}` : "/cards");
}

// No.6 学習カード詳細取得
export function getCardById(id) {
  return request(`/cards/${id}`);
}

// No.7 学習カード新規登録
export function createCard(payload) {
  return request("/cards", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// No.8 学習カード更新
export function updateCard(id, payload) {
  return request(`/cards/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

// No.9 学習カード削除
export function deleteCard(id) {
  return request(`/cards/${id}`, {
    method: "DELETE",
  });
}

// No.10 演習結果更新（案Aの判定ルール）
export function updateCardProgress(id, isCorrect) {
  return request(`/cards/${id}/progress`, {
    method: "PUT",
    body: JSON.stringify({ is_correct: isCorrect }),
  });
}

// No.11 全進捗一括リセット
export function resetAllProgress() {
  return request("/cards/reset", {
    method: "PUT",
  });
}
