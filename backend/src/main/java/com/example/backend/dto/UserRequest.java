package com.example.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record UserRequest(
        @NotBlank(message = "利用者名は必須です")
        @Size(max = 20, message = "利用者名は20文字以内で入力してください")
        String user_name,

        @NotNull(message = "受検予定日は必須です")
        LocalDate exam_date,

        @NotNull(message = "1日の目標学習数は必須です")
        @Min(value = 1, message = "1日の目標学習数は1以上で入力してください")
        @Max(value = 50, message = "1日の目標学習数は50以下で入力してください")
        Integer daily_goal
) {
}