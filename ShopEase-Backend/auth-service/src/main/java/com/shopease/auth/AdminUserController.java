package com.shopease.auth;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final UserRepository repo;

    public AdminUserController(UserRepository repo) {
        this.repo = repo;
    }

    public record UserResponse(
        Long id,
        String name,
        String email,
        String role
    ) {}

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<UserResponse> getAllUsers() {

        return repo.findAll()
            .stream()
            .map(user -> new UserResponse(
                user.id,
                user.name,
                user.email,
                user.role
            ))
            .toList();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public UserResponse getUser(@PathVariable Long id) {

        AppUser user = repo.findById(id)
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User not found"
                )
            );

        return new UserResponse(
            user.id,
            user.name,
            user.email,
            user.role
        );
    }
}