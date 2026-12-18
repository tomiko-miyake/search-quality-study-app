package com.example.backend.controller;

import com.example.backend.dto.MessageResponse;
import com.example.backend.dto.ProgressRequest;
import com.example.backend.dto.ProgressResponse;
import com.example.backend.dto.StudyCardRequest;
import com.example.backend.dto.StudyCardResponse;
import com.example.backend.entity.Category;
import com.example.backend.entity.StudyCard;
import com.example.backend.repository.CategoryRepository;
import com.example.backend.repository.StudyCardRepository;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cards")
public class StudyCardController {

    private final StudyCardRepository studyCardRepository;
    private final CategoryRepository categoryRepository;

    public StudyCardController(
            StudyCardRepository studyCardRepository,
            CategoryRepository categoryRepository
    ) {
        this.studyCardRepository = studyCardRepository;
        this.categoryRepository = categoryRepository;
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

    // No.7 学習カード新規登録API: POST /api/cards
    @PostMapping
    public ResponseEntity<?> createCard(@Valid @RequestBody StudyCardRequest request) {
        Optional<Category> categoryOpt = categoryRepository.findById(request.category_id());
        if (categoryOpt.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("指定されたカテゴリが見つかりません"));
        }

        StudyCard card = new StudyCard();
        card.setCategory(categoryOpt.get());
        card.setEnglishText(request.english_text().trim());
        card.setJapaneseText(request.japanese_text().trim());
        card.setWordGrammarNote(emptyToNull(request.word_grammar_note()));
        card.setQuizQuestion(emptyToNull(request.quiz_question()));
        card.setQuizAnswer(emptyToNull(request.quiz_answer()));
        card.setStatus("未学習");
        card.setAttemptCount(0);
        card.setCorrectCount(0);

        StudyCard saved = studyCardRepository.save(card);
        return ResponseEntity.status(HttpStatus.CREATED).body(StudyCardResponse.from(saved));
    }

    // No.11 全進捗一括リセットAPI: PUT /api/cards/reset
    @PutMapping("/reset")
    @Transactional
    public ResponseEntity<MessageResponse> resetAllProgress() {
        List<StudyCard> cards = studyCardRepository.findAll();
        for (StudyCard card : cards) {
            card.setStatus("未学習");
            card.setAttemptCount(0);
            card.setCorrectCount(0);
        }
        studyCardRepository.saveAll(cards);
        return ResponseEntity.ok(new MessageResponse("全カードの進捗をリセットしました"));
    }

    // No.8 学習カード更新API: PUT /api/cards/{id}
    @PutMapping("/{id}")
    public ResponseEntity<?> updateCard(
            @PathVariable Long id,
            @Valid @RequestBody StudyCardRequest request
    ) {
        if (request.card_id() != null && !request.card_id().equals(id)) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("URLのcard_idとリクエスト本文のcard_idが一致しません"));
        }

        Optional<StudyCard> cardOpt = studyCardRepository.findById(id);
        if (cardOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Optional<Category> categoryOpt = categoryRepository.findById(request.category_id());
        if (categoryOpt.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("指定されたカテゴリが見つかりません"));
        }

        StudyCard card = cardOpt.get();
        card.setCategory(categoryOpt.get());
        card.setEnglishText(request.english_text().trim());
        card.setJapaneseText(request.japanese_text().trim());
        card.setWordGrammarNote(emptyToNull(request.word_grammar_note()));
        card.setQuizQuestion(emptyToNull(request.quiz_question()));
        card.setQuizAnswer(emptyToNull(request.quiz_answer()));
        if (request.status() != null && !request.status().isBlank()) {
            card.setStatus(request.status());
        }

        StudyCard updated = studyCardRepository.save(card);
        return ResponseEntity.ok(StudyCardResponse.from(updated));
    }

    // No.9 学習カード削除API: DELETE /api/cards/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<MessageResponse> deleteCard(@PathVariable Long id) {
        if (!studyCardRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        studyCardRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("学習カードを削除しました"));
    }

    // No.10 演習結果更新API: PUT /api/cards/{id}/progress（案Aの判定ルール）
    @PutMapping("/{id}/progress")
    public ResponseEntity<ProgressResponse> updateProgress(
            @PathVariable Long id,
            @Valid @RequestBody ProgressRequest request
    ) {
        Optional<StudyCard> cardOpt = studyCardRepository.findById(id);
        if (cardOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        StudyCard card = cardOpt.get();
        int nextAttempt = card.getAttemptCount() + 1;
        int nextCorrect = card.getCorrectCount();

        if (Boolean.TRUE.equals(request.is_correct())) {
            nextCorrect += 1;
            card.setStatus("習得済");
        } else {
            int wrongCount = nextAttempt - nextCorrect;
            card.setStatus(wrongCount >= 2 ? "苦手" : "未学習");
        }

        card.setAttemptCount(nextAttempt);
        card.setCorrectCount(nextCorrect);

        StudyCard updated = studyCardRepository.save(card);
        return ResponseEntity.ok(ProgressResponse.from(updated));
    }

    private String emptyToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}