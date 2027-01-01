package com.shopease.product;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
@Entity @Table(name="products") public class Product {
@Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
public String name;
public String category;
 @NotNull public java.math.BigDecimal price;
public String description;
public String imageUrl;
}