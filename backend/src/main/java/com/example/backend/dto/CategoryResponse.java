package com.example.backend.dto;

import com.example.backend.entity.Category;

public record CategoryResponse(
        Long category_id,
        String category_name
) {
    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
                category.getCategoryId(),
                category.getCategoryName()
        );
    }
}