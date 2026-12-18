package com.example.backend.dto;

import com.example.backend.entity.User;
import java.time.LocalDate;

public record UserResponse(
        Long user_id,
        String user_name,
        LocalDate exam_date,
        Integer daily_goal
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getUserId(),
                user.getUserName(),
                user.getExamDate(),
                user.getDailyGoal()
        );
    }
}