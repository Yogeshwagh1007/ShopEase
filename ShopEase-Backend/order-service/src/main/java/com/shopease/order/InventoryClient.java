package com.shopease.order;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class InventoryClient {

    private final RestClient client;
    private final String inventoryUrl;

    public InventoryClient(
            @Value("${inventory.service.url:http://localhost:8086}")
            String inventoryUrl) {

        this.client = RestClient.create();
        this.inventoryUrl = inventoryUrl;
    }

    public void reduceStock(Long productId, Integer quantity) {
        try {
            String internalKey = System.getenv("INTERNAL_SERVICE_KEY");

            if (internalKey == null || internalKey.isBlank()) {
                throw new IllegalStateException(
                    "INTERNAL_SERVICE_KEY is not configured"
                );
            }

            client.post()
                .uri(inventoryUrl + "/api/inventory/reduce/"
                        + productId + "?quantity=" + quantity)
                .header("X-Internal-Service-Key", internalKey)
                .retrieve()
                .toBodilessEntity();

        } catch (RestClientResponseException e) {
            if (e.getStatusCode().value() == 409) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Insufficient stock"
                );
            }

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Inventory Service error"
            );
        }
    }
}