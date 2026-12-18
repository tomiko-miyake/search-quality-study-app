package com.example.backend.controller;

import com.example.backend.dto.StudyCardResponse;
import com.example.backend.repository.StudyCardRepository;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cards")
public class StudyCardController {

    private final StudyCardRepository studyCardRepository;

    public StudyCardController(StudyCardRepository studyCardRepository) {
        this.studyCardRepository = studyCardRepository;
    }

    // No.5 学習カード一覧・検索API: GET /api/cards
    @GetMapping
    public List<StudyCardResponse> getCards(
            @RequestParam(required = false) String keyword,
            @RequestParam(name = "category_id", required = false) Long categoryId,
            @RequestParam(required = false) String status
    ) {
        String normalizedKeyword = (keyword == null || keyword.isBlank()) ? null : keyword.trim();
        String normalizedStatus = (status == null || status.isBlank()) ? null : status.trim();

        return studyCardRepository.searchCards(normalizedKeyword, categoryId, normalizedStatus)
                .stream()
                .map(StudyCardResponse::from)
                .toList();
    }

    // No.6 学習カード詳細取得API: GET /api/cards/{id}
    @GetMapping("/{id}")
    public ResponseEntity<StudyCardResponse> getCardById(@PathVariable Long id) {
        return studyCardRepository.findById(id)
                .map(card -> ResponseEntity.ok(StudyCardResponse.from(card)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}