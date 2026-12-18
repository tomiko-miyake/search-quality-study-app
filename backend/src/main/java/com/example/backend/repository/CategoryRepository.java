package com.example.backend.repository;

import com.example.backend.entity.Category;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    // category_id の昇順（1〜5）で全件取得する
    List<Category> findAllByOrderByCategoryIdAsc();
}