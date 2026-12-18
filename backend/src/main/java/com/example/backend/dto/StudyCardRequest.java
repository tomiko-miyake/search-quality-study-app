package com.example.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record StudyCardRequest(
        Long card_id,

        @NotNull(message = "カテゴリは必須です")
        Long category_id,

        @NotBlank(message = "英語原文は必須です")
        @Size(max = 1000, message = "英語原文は1000文字以内で入力してください")
        String english_text,

        @NotBlank(message = "日本語訳は必須です")
        @Size(max = 1000, message = "日本語訳は1000文字以内で入力してください")
        String japanese_text,

        @Size(max = 1000, message = "単語・文法解説は1000文字以内で入力してください")
        String word_grammar_note,

        @Size(max = 500, message = "練習問題は500文字以内で入力してください")
        String quiz_question,

        @Size(max = 200, message = "正解は200文字以内で入力してください")
        String quiz_answer,

        @Pattern(regexp = "^(未学習|習得済|苦手)$", message = "ステータスは 未学習 / 習得済 / 苦手 のいずれかを指定してください")
        String status
) {
}