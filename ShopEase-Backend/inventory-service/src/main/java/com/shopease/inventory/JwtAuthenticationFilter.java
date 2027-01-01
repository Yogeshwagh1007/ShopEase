package com.shopease.inventory;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {

            String token = header.substring(7);

            try {
                ClaimsData claimsData = extractClaims(token);

                var authentication =
                        new UsernamePasswordAuthenticationToken(
                                claimsData.userId(),
                                null,
                                List.of(
                                        new SimpleGrantedAuthority(
                                                "ROLE_" + claimsData.role()
                                        )
                                )
                        );

                SecurityContextHolder.getContext()
                        .setAuthentication(authentication);

            } catch (JwtException | IllegalArgumentException e) {
                SecurityContextHolder.clearContext();

                response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Invalid or expired JWT"
                );
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private ClaimsData extractClaims(String token) {
        var claims = jwtService.validateToken(token);

        String userId = claims.getSubject();
        String role = claims.get("role", String.class);

        if (userId == null || role == null) {
            throw new IllegalArgumentException("Invalid JWT claims");
        }

        return new ClaimsData(userId, role);
    }

    private record ClaimsData(String userId, String role) {}
}
