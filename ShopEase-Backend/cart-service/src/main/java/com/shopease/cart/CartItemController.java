package com.shopease.cart;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/cart")
public class CartItemController {

    private final CartItemRepository repo;

    public CartItemController(CartItemRepository repo) {
        this.repo = repo;
    }

    private Long currentUserId(Authentication auth) {
        return Long.valueOf(auth.getName());
    }

    private void checkOwner(Long userId, Authentication auth) {
        if (!userId.equals(currentUserId(auth))) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You cannot access another user's cart"
            );
        }
    }

    @GetMapping
    public List<CartItem> all(Authentication auth) {
        return repo.findByUserId(currentUserId(auth));
    }

    @GetMapping("/{id}")
    public CartItem one(@PathVariable Long id, Authentication auth) {
        CartItem item = repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Cart item not found"
            )
        );

        checkOwner(item.userId, auth);
        return item;
    }

    @PostMapping
    public CartItem create(
            @Valid @RequestBody CartItem body,
            Authentication auth
    ) {
        body.id = null;
        body.userId = currentUserId(auth);
        return repo.save(body);
    }

    @PutMapping("/{id}")
    public CartItem update(
            @PathVariable Long id,
            @Valid @RequestBody CartItem body,
            Authentication auth
    ) {
        one(id, auth);
        body.id = id;
        body.userId = currentUserId(auth);
        return repo.save(body);
    }

    @DeleteMapping("/{id}")
    public void delete(
            @PathVariable Long id,
            Authentication auth
    ) {
        one(id, auth);
        repo.deleteById(id);
    }

    @GetMapping("/user/{userId}")
    public List<CartItem> user(
            @PathVariable Long userId,
            Authentication auth
    ) {
        checkOwner(userId, auth);
        return repo.findByUserId(userId);
    }
}