package com.example.backend.controller;

import com.example.backend.dto.MessageResponse;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // 入力チェック（@Valid）エラーを 400 + 日本語メッセージで返す
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<MessageResponse> handleValidation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getDefaultMessage())
                .collect(Collectors.joining(" / "));
        return ResponseEntity.badRequest().body(new MessageResponse(message));
    }

    // 日付形式やJSON形式が壊れている場合に 400 を返す
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<MessageResponse> handleNotReadable() {
        return ResponseEntity.badRequest()
                .body(new MessageResponse("入力データの形式が正しくありません"));
    }

    // URLの {id} に数字以外が渡された場合に 400 を返す
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<MessageResponse> handleTypeMismatch() {
        return ResponseEntity.badRequest()
                .body(new MessageResponse("URLのパラメータ形式が正しくありません"));
    }
}