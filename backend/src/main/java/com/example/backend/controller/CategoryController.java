package com.example.backend.controller;

import com.example.backend.dto.CategoryResponse;
import com.example.backend.repository.CategoryRepository;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // No.4 カテゴリ一覧取得API: GET /api/categories
    @GetMapping
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAllByOrderByCategoryIdAsc()
                .stream()
                .map(CategoryResponse::from)
                .toList();
    }
}