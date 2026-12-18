package com.example.backend.dto;

import com.example.backend.entity.StudyCard;

public record ProgressResponse(
        String status,
        Integer attempt_count,
        Integer correct_count
) {
    public static ProgressResponse from(StudyCard card) {
        return new ProgressResponse(
                card.getStatus(),
                card.getAttemptCount(),
                card.getCorrectCount()
        );
    }
}