package com.shopease.inventory;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface StockRepository extends JpaRepository<Stock, Long> {

    Optional<Stock> findByProductId(Long productId);

    @Modifying
    @Query("""
        UPDATE Stock s
        SET s.quantity = s.quantity - :quantity
        WHERE s.productId = :productId
        AND s.quantity >= :quantity
    """)
    int reduceStock(
        @Param("productId") Long productId,
        @Param("quantity") Integer quantity
    );
}