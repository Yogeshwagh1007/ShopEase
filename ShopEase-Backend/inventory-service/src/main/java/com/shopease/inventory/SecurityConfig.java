package com.shopease.inventory;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtFilter;
    private final InternalServiceAuthFilter internalFilter;

    public SecurityConfig(
        JwtAuthenticationFilter jwtFilter,
        InternalServiceAuthFilter internalFilter) {

    this.jwtFilter = jwtFilter;
    this.internalFilter = internalFilter;
}

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        return http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/error").permitAll()

                        // Block stock reduction until service-to-service
                        // authentication is implemented.
                        .requestMatchers(
                                "/api/inventory/reduce/**"
                        ).permitAll()

                        // Public inventory read APIs
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/inventory/**"
                        ).permitAll()

                        // ADMIN-only inventory changes
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/inventory/**"
                        ).hasRole("ADMIN")
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/inventory/**"
                        ).hasRole("ADMIN")
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/inventory/**"
                        ).hasRole("ADMIN")

                        .anyRequest().authenticated()
                )
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, e) ->
                                response.sendError(
                                        HttpStatus.UNAUTHORIZED.value(),
                                        "Unauthorized"
                                )
                        )
                        .accessDeniedHandler((request, response, e) ->
                                response.sendError(
                                        HttpStatus.FORBIDDEN.value(),
                                        "Forbidden"
                                )
                        )
                )
                .addFilterBefore(
                        jwtFilter,
                        UsernamePasswordAuthenticationFilter.class
                )
                .addFilterBefore(
                  internalFilter,
                  JwtAuthenticationFilter.class
                )
                .build();
    }
}