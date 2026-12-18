package com.example.backend.dto;

import com.example.backend.entity.StudyCard;

public record StudyCardResponse(
        Long card_id,
        Long category_id,
        String category_name,
        String english_text,
        String japanese_text,
        String word_grammar_note,
        String quiz_question,
        String quiz_answer,
        String status,
        Integer attempt_count,
        Integer correct_count
) {
    public static StudyCardResponse from(StudyCard card) {
        return new StudyCardResponse(
                card.getCardId(),
                card.getCategory().getCategoryId(),
                card.getCategory().getCategoryName(),
                card.getEnglishText(),
                card.getJapaneseText(),
                card.getWordGrammarNote(),
                card.getQuizQuestion(),
                card.getQuizAnswer(),
                card.getStatus(),
                card.getAttemptCount(),
                card.getCorrectCount()
        );
    }
}