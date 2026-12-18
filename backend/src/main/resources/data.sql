-- ==========================================
-- カテゴリ初期データ（5件）
-- ※IDは自動採番（上から順に 1〜5 になります）
-- ==========================================
INSERT INTO categories (category_name) VALUES ('概要対訳');
INSERT INTO categories (category_name) VALUES ('必須');
INSERT INTO categories (category_name) VALUES ('推奨');
INSERT INTO categories (category_name) VALUES ('複合');
INSERT INTO categories (category_name) VALUES ('レアケース');

-- ==========================================
-- 学習カード初期データ（オリジナルサンプル 10件）
-- ※テストしやすいよう、ステータス（未学習/習得済/苦手）や問題未設定を混ぜています
-- ※users テーブルは、未登録（404）時の画面確認のため初期データ0件にします
-- ==========================================

-- 1〜2: 概要対訳（category_id = 1）
INSERT INTO study_cards (category_id, english_text, japanese_text, word_grammar_note, quiz_question, quiz_answer, status, attempt_count, correct_count)
VALUES (1, 'Users often expect clear and helpful answers right at the top of the search results.', '利用者は多くの場合、検索結果の一番上に分かりやすく役立つ答えを期待している。', 'expect = 期待する / right at the top = まさに一番上に', '文中の expect の意味として最も近い日本語は？', '期待する', '習得済', 1, 1);

INSERT INTO study_cards (category_id, english_text, japanese_text, word_grammar_note, quiz_question, quiz_answer, status, attempt_count, correct_count)
VALUES (1, 'Reading the full description carefully helps avoid misunderstandings during evaluation.', '説明の全文を注意深く読むことは、評価中の誤解を避けるのに役立つ。', '動名詞主語 Reading ... が単数扱いのため helps に s が付く / avoid = 避ける', 'なぜ help ではなく helps になっていますか？', '主語が Reading ... という動名詞（単数扱い）だから', '未学習', 0, 0);

-- 3〜4: 必須（category_id = 2）
INSERT INTO study_cards (category_id, english_text, japanese_text, word_grammar_note, quiz_question, quiz_answer, status, attempt_count, correct_count)
VALUES (2, 'Always check whether the information on the page is accurate and up to date.', 'ページ上の情報が正確かつ最新かどうかを必ず確認すること。', 'whether = ～かどうか / accurate = 正確な / up to date = 最新の', 'up to date の意味は？', '最新の', '習得済', 2, 2);

INSERT INTO study_cards (category_id, english_text, japanese_text, word_grammar_note, quiz_question, quiz_answer, status, attempt_count, correct_count)
VALUES (2, 'If a website cannot be loaded at all, record the error clearly instead of guessing.', 'ウェブサイトがまったく読み込めない場合は、推測せずにエラーを明確に記録すること。', 'not ... at all = まったく～ない / instead of ~ing = ～する代わりに', NULL, NULL, '未学習', 0, 0);

-- 5〜6: 推奨（category_id = 3）
INSERT INTO study_cards (category_id, english_text, japanese_text, word_grammar_note, quiz_question, quiz_answer, status, attempt_count, correct_count)
VALUES (3, 'When two pages offer similar facts, prefer the one with clearer layout and navigation.', '2つのページが似た事実を提供している場合は、構成や案内がより分かりやすいほうを優先する。', 'offer = 提供する / prefer = より好む・優先する / navigation = 案内・メニュー構成', 'similar と反対の意味に近い語は？', 'different', '未学習', 0, 0);

INSERT INTO study_cards (category_id, english_text, japanese_text, word_grammar_note, quiz_question, quiz_answer, status, attempt_count, correct_count)
VALUES (3, 'Short bullet points can make technical explanations much easier for beginners to scan.', '短い箇条書きは、初心者にとって技術的な説明をざっと読み取りやすくできる。', 'bullet points = 箇条書き / make A B = AをBの状態にする / scan = ざっと目を通す', 'bullet points の日本語訳は？', '箇条書き', '未学習', 0, 0);

-- 7〜8: 複合（category_id = 4）
INSERT INTO study_cards (category_id, english_text, japanese_text, word_grammar_note, quiz_question, quiz_answer, status, attempt_count, correct_count)
VALUES (4, 'Although the headline sounds relevant, the main body focuses on a completely different topic.', '見出しは関連しているように見えるが、本文はまったく別の話題に焦点を当てている。', 'although = ～だが（接続詞） / relevant = 関連性のある / focus on = ～に焦点を当てる', 'although の役割と意味は？', '～だが（逆接の接続詞）', '苦手', 2, 0);

INSERT INTO study_cards (category_id, english_text, japanese_text, word_grammar_note, quiz_question, quiz_answer, status, attempt_count, correct_count)
VALUES (4, 'A query may contain multiple intentions, so consider both location and language before judging.', '検索語句には複数の意図が含まれている可能性があるため、判断前に場所と言語の両方を考慮すること。', 'query = 検索語句 / intention = 意図 / both A and B = AとBの両方', '文中の multiple はどのような意味？', '複数の', '未学習', 0, 0);

-- 9〜10: レアケース（category_id = 5）
INSERT INTO study_cards (category_id, english_text, japanese_text, word_grammar_note, quiz_question, quiz_answer, status, attempt_count, correct_count)
VALUES (5, 'For very old historical events, official archives may be limited but remain trustworthy.', '非常に古い歴史的な出来事については、公式資料が限られている場合もあるが信頼性は保たれる。', 'archive = 記録資料 / limited = 限られた / remain = ～のままである / trustworthy = 信頼できる', 'trustworthy の意味は？', '信頼できる', '未学習', 0, 0);

INSERT INTO study_cards (category_id, english_text, japanese_text, word_grammar_note, quiz_question, quiz_answer, status, attempt_count, correct_count)
VALUES (5, 'Pages written in another language might still help when the requested document exists only there.', '求められている文書がそこにしかない場合、別の言語で書かれたページでも役立つことがある。', 'Pages written in ... = ～で書かれたページ（過去分詞の後置修飾） / exist = 存在する', 'might still help のニュアンスは？', 'それでも役立つかもしれない', '未学習', 0, 0);