package com.shopease.cart;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "cart_items")
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    // User ID is assigned by backend
    public Long userId;

    @NotNull
    public Long productId;

    @NotNull
    @Min(1)
    public Integer quantity;
}