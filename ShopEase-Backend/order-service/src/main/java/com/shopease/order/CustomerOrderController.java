package com.shopease.order;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import jakarta.validation.Valid;
import java.util.*;

@RestController
@RequestMapping("/api/orders")
public class CustomerOrderController {

    private final CustomerOrderRepository repo;
    private final OrderService orderService;

    public CustomerOrderController(
        CustomerOrderRepository repo,
        OrderService orderService) {
           this.repo = repo;
           this.orderService = orderService;
        }

    private Long currentUserId(Authentication auth) {
        return Long.valueOf(auth.getName());
    }

    private void checkOwner(Long userId, Authentication auth) {
        if (!userId.equals(currentUserId(auth))) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You cannot access another user's orders"
            );
        }
    }

    @GetMapping
    public List<CustomerOrder> all(Authentication auth) {
        return repo.findByUserId(currentUserId(auth));
    }

    @GetMapping("/{id}")
    public CustomerOrder one(
            @PathVariable Long id,
            Authentication auth
    ) {
        CustomerOrder order = repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Order not found"
            )
        );

        checkOwner(order.userId, auth);
        return order;
    }

    @PostMapping
    public CustomerOrder create(
            @Valid @RequestBody CustomerOrder body,
            Authentication auth
    ) {
        body.id = null;
        body.userId = currentUserId(auth);
        body.status = "PLACED";
        return repo.save(body);
    }

    @PutMapping("/{id}")
    public CustomerOrder update(
            @PathVariable Long id,
            @Valid @RequestBody CustomerOrder body,
            Authentication auth
    ) {
        one(id, auth);
        body.id = id;
        body.userId = currentUserId(auth);
        body.status = "PLACED";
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
    public List<CustomerOrder> user(
            @PathVariable Long userId,
            Authentication auth
    ) {
        checkOwner(userId, auth);
        return repo.findByUserId(userId);
    }

    @PutMapping("/{id}/status")
    public CustomerOrder status(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth
    ) {
        CustomerOrder order = one(id, auth);

        order.status = body.getOrDefault(
            "status",
            order.status
        );

        return repo.save(order);
    }
    @PostMapping("/place")
public CustomerOrder placeOrder(
        @Valid @RequestBody PlaceOrderRequest request,
        Authentication auth) {

    Long userId = Long.valueOf(auth.getName());

    return orderService.placeOrder(request, userId);
}
@GetMapping("/admin/all")
public List<CustomerOrder> allOrdersForAdmin() {
    return repo.findAll();
}
}