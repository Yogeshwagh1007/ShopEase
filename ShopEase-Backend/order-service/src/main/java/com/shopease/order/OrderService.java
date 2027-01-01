package com.shopease.order;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {

    private final CustomerOrderRepository repo;
    private final InventoryClient inventoryClient;
    private final ObjectMapper objectMapper;

    public OrderService(
            CustomerOrderRepository repo,
            InventoryClient inventoryClient,
            ObjectMapper objectMapper) {
        this.repo = repo;
        this.inventoryClient = inventoryClient;
        this.objectMapper = objectMapper;
    }

    public CustomerOrder placeOrder(
            PlaceOrderRequest request,
            Long userId) {

        try {
            String itemsJson =
                    objectMapper.writeValueAsString(request.items());

            // Reduce stock for each product
            for (PlaceOrderRequest.OrderItemRequest item
                    : request.items()) {

                inventoryClient.reduceStock(
                        item.productId(),
                        item.quantity()
                );
            }

            CustomerOrder order = new CustomerOrder();
            order.userId = userId;
            order.itemsJson = itemsJson;
            order.total = request.total();
            order.deliveryAddress = request.deliveryAddress();
            order.status = "PLACED";

            return repo.save(order);

        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid order items"
            );
        }
    }
}