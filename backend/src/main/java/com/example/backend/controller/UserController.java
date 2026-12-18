package com.example.backend.controller;

import com.example.backend.dto.MessageResponse;
import com.example.backend.dto.UserRequest;
import com.example.backend.dto.UserResponse;
import com.example.backend.entity.User;
import com.example.backend.repository.UserRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // No.1 利用者・計画取得API: GET /api/user
    @GetMapping
    public ResponseEntity<UserResponse> getUser() {
        List<User> users = userRepository.findAll();
        if (users.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(UserResponse.from(users.get(0)));
    }

    // No.2 利用者・計画登録・更新API: POST /api/user
    @PostMapping
    public ResponseEntity<UserResponse> saveOrUpdateUser(@Valid @RequestBody UserRequest request) {
        List<User> users = userRepository.findAll();
        if (users.isEmpty()) {
            User newUser = new User(
                    request.user_name().trim(),
                    request.exam_date(),
                    request.daily_goal()
            );
            User saved = userRepository.save(newUser);
            return ResponseEntity.status(HttpStatus.CREATED).body(UserResponse.from(saved));
        }

        User existing = users.get(0);
        existing.setUserName(request.user_name().trim());
        existing.setExamDate(request.exam_date());
        existing.setDailyGoal(request.daily_goal());
        User updated = userRepository.save(existing);
        return ResponseEntity.ok(UserResponse.from(updated));
    }

    // No.3 利用者・計画削除API: DELETE /api/user/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<MessageResponse> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("利用者・計画情報を削除しました"));
    }
}