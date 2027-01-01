package com.shopease.order;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
@Entity @Table(name="customer_orders") public class CustomerOrder {
@Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @NotNull public Long userId;
public String itemsJson;
 @NotNull public java.math.BigDecimal total;
public String status;
public String deliveryAddress;
}