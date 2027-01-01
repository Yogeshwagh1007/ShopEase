package com.shopease.inventory;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "inventory")
public class Stock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @NotNull
    public Long productId;

    @NotNull
    @Min(value = 0, message = "Stock cannot be negative")
    public Integer quantity;
}