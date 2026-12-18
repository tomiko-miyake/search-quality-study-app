package com.example.backend.repository;

import com.example.backend.entity.StudyCard;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudyCardRepository extends JpaRepository<StudyCard, Long> {

    // 任意条件（キーワード・カテゴリ・ステータス）で絞り込み、card_id の昇順で返す
    @Query("""
            SELECT c FROM StudyCard c
            WHERE (:categoryId IS NULL OR c.category.categoryId = :categoryId)
              AND (:status IS NULL OR c.status = :status)
              AND (:keyword IS NULL OR
                   LOWER(c.englishText) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
                   LOWER(c.japaneseText) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
                   LOWER(COALESCE(c.wordGrammarNote, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            ORDER BY c.cardId ASC
            """)
    List<StudyCard> searchCards(
            @Param("keyword") String keyword,
            @Param("categoryId") Long categoryId,
            @Param("status") String status
    );
}