package com.shopease.auth;
import jakarta.persistence.*;
@Entity @Table(name="app_users",uniqueConstraints=@UniqueConstraint(columnNames="email")) public class AppUser {@Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;public String name;public String email;public String passwordHash;public String role="CUSTOMER";}