package com.shopease.category;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
@Entity @Table(name="categories",uniqueConstraints=@UniqueConstraint(columnNames="name"))
public class Category {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @NotBlank @Column(nullable=false,unique=true,length=120) public String name;
 public Category() {}
 public Category(String name) { this.name=name; }
}
