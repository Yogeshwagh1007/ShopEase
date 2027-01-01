package com.shopease.apigateway;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.ResourceAccessException;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

@RestController
public class GatewayController {

    private final RestClient client = RestClient.builder()
            .requestFactory(createRequestFactory())
            .build();

    private static final Map<String, String> TARGETS = Map.of(
            "auth", System.getenv().getOrDefault("AUTH_URL", "http://localhost:8081"),
             "admin", System.getenv().getOrDefault("AUTH_URL", "http://localhost:8081"),
            "products", System.getenv().getOrDefault("PRODUCT_URL", "http://localhost:8082"),
            "cart", System.getenv().getOrDefault("CART_URL", "http://localhost:8083"),
            "orders", System.getenv().getOrDefault("ORDER_URL", "http://localhost:8084"),
            "inventory", System.getenv().getOrDefault("INVENTORY_URL", "http://localhost:8086"),
            "categories", System.getenv().getOrDefault("CATEGORY_URL", "http://localhost:8087")
    );

    private static org.springframework.http.client.SimpleClientHttpRequestFactory
    createRequestFactory() {

        var factory =
                new org.springframework.http.client.SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(Duration.ofSeconds(3));
        factory.setReadTimeout(Duration.ofSeconds(5));

        return factory;
    }

    @RequestMapping(
            value = "/api/{service}/**",
            method = {
                    RequestMethod.GET,
                    RequestMethod.POST,
                    RequestMethod.PUT,
                    RequestMethod.DELETE
            }
    )
    public ResponseEntity<String> proxy(
            @PathVariable String service,
            HttpServletRequest request,
            @RequestBody(required = false) String body,
            @RequestHeader HttpHeaders headers) {

        String target = TARGETS.get(service);

        if (target == null) {
            return ResponseEntity.notFound().build();
        }

        String uri = target + request.getRequestURI()
                + (request.getQueryString() == null
                ? ""
                : "?" + request.getQueryString());

        try {
            RestClient.RequestBodySpec spec = client
                    .method(HttpMethod.valueOf(request.getMethod()))
                    .uri(uri)
                    .headers(h -> {
                        h.addAll(headers);
                        h.remove(HttpHeaders.HOST);
                        h.remove(HttpHeaders.CONTENT_LENGTH);
                        h.remove(HttpHeaders.CONNECTION);
                        h.remove(HttpHeaders.TRANSFER_ENCODING);
                    });

            if (body != null) {
                spec.body(body);
            }

            return spec.exchange((req, res) -> {

                String responseBody = new String(
                        res.getBody().readAllBytes(),
                        StandardCharsets.UTF_8
                );

                HttpHeaders responseHeaders = new HttpHeaders();

                MediaType contentType = res.getHeaders().getContentType();

                if (contentType != null) {
                    responseHeaders.setContentType(contentType);
                }

                return ResponseEntity
                        .status(res.getStatusCode())
                        .headers(responseHeaders)
                        .body(responseBody);
            });

        } catch (ResourceAccessException e) {
            return ResponseEntity
                    .status(HttpStatus.BAD_GATEWAY)
                    .body("Downstream service unavailable: " + service);

        } catch (Exception e) {
            return ResponseEntity
                    .status(HttpStatus.BAD_GATEWAY)
                    .body("Gateway error while calling: " + service);
        }
    }
}