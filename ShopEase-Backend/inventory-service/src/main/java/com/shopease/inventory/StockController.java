package com.shopease.inventory;
import org.springframework.web.bind.annotation.*;import org.springframework.web.server.ResponseStatusException;import org.springframework.http.HttpStatus;import jakarta.validation.Valid;import java.util.*;
@RestController @RequestMapping("/api/inventory") public class StockController {
private final StockRepository repo;
private final StockService stockService;

public StockController(
        StockRepository repo,
        StockService stockService
) {
    this.repo = repo;
    this.stockService = stockService;
}
@GetMapping("/{id}") public Stock one(@PathVariable Long id){return repo.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Not found"));}
@PostMapping public Stock create(@Valid @RequestBody Stock body){body.id=null;return repo.save(body);}
@PutMapping("/{id}") public Stock update(@PathVariable Long id,@Valid @RequestBody Stock body){one(id);body.id=id;return repo.save(body);}
@DeleteMapping("/{id}") public void delete(@PathVariable Long id){one(id);repo.deleteById(id);}
@GetMapping("/product/{productId}") public Stock product(@PathVariable Long productId){return repo.findByProductId(productId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Stock not found"));}
@GetMapping("/check/{productId}")
public Map<String, Object> checkStock(
        @PathVariable Long productId,
        @RequestParam Integer quantity) {

    if (quantity == null || quantity <= 0) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Quantity must be greater than zero"
        );
    }

    Stock stock = repo.findByProductId(productId)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Product stock not found"
        ));

    boolean available = stock.quantity >= quantity;

    return Map.of(
        "productId", productId,
        "requestedQuantity", quantity,
        "availableStock", stock.quantity,
        "available", available
    );
}
@PostMapping("/reduce/{productId}")
public Map<String, Object> reduceStock(
        @PathVariable Long productId,
        @RequestParam Integer quantity) {

    stockService.reduceStock(productId, quantity);

    return Map.of(
        "message", "Stock reduced successfully",
        "productId", productId,
        "reducedQuantity", quantity
    );
}
}