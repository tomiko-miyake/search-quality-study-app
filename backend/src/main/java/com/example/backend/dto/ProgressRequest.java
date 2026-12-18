package com.example.backend.dto;

import jakarta.validation.constraints.NotNull;

public record ProgressRequest(
        @NotNull(message = "is_correct（正解／不正解）は必須です")
        Boolean is_correct
) {
}