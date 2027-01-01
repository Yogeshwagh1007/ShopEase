package com.shopease.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

public record PlaceOrderRequest(

    @NotEmpty
    List<@Valid OrderItemRequest> items,

    @NotNull
    @DecimalMin("0.01")
    BigDecimal total,

    @NotBlank
    String deliveryAddress

) {
    public record OrderItemRequest(
        @NotNull Long productId,
        @NotNull @Min(1) Integer quantity
    ) {}
}
