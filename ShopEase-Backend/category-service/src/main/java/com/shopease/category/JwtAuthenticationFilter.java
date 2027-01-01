package com.shopease.category;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import javax.crypto.SecretKey;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
 private final SecretKey key;
 public JwtAuthenticationFilter() {
  String secret=System.getenv("JWT_SECRET");
  if(secret==null || secret.getBytes(StandardCharsets.UTF_8).length<32) throw new IllegalStateException("JWT_SECRET must contain at least 32 bytes");
  key=Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
 }
 @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain) throws ServletException,IOException {
  String header=req.getHeader("Authorization");
  if(header==null || !header.startsWith("Bearer ")) { chain.doFilter(req,res); return; }
  try {
   Claims claims=Jwts.parser().verifyWith(key).build().parseSignedClaims(header.substring(7).trim()).getPayload();
   String userId=claims.getSubject(); String role=claims.get("role",String.class);
   if(userId==null || !userId.matches("[0-9]+") || !("ADMIN".equals(role)||"CUSTOMER".equals(role))) throw new IllegalArgumentException("Invalid claims");
   SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(userId,null,List.of(new SimpleGrantedAuthority(role))));
   chain.doFilter(req,res);
  } catch(JwtException|IllegalArgumentException e) {
   SecurityContextHolder.clearContext(); res.setStatus(401); res.setContentType("application/json"); res.getWriter().write("{\"error\":\"Invalid or expired token\"}");
  }
 }
}
