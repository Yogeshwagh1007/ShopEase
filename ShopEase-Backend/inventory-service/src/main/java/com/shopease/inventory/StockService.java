package com.shopease.inventory;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class StockService {

    private final StockRepository repo;

    public StockService(StockRepository repo) {
        this.repo = repo;
    }

    @Transactional
    public void reduceStock(Long productId, Integer quantity) {

        if (productId == null || productId <= 0 ||
            quantity == null || quantity <= 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Product ID and quantity must be positive"
            );
        }

        int updated = repo.reduceStock(productId, quantity);

        if (updated == 0) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Insufficient stock or product not found"
            );
        }
    }
}