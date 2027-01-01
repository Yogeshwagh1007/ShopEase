package com.shopease.product;
import org.springframework.web.bind.annotation.*;import org.springframework.web.server.ResponseStatusException;import org.springframework.http.HttpStatus;import jakarta.validation.Valid;import java.util.*;
@RestController @RequestMapping("/api/products") public class ProductController {
private final ProductRepository repo;public ProductController(ProductRepository repo){this.repo=repo;}
@GetMapping public List<Product> all(){return repo.findAll();}
@GetMapping("/{id}") public Product one(@PathVariable Long id){return repo.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Not found"));}
@PostMapping public Product create(@Valid @RequestBody Product body){body.id=null;return repo.save(body);}
@PutMapping("/{id}") public Product update(@PathVariable Long id,@Valid @RequestBody Product body){one(id);body.id=id;return repo.save(body);}
@DeleteMapping("/{id}") public void delete(@PathVariable Long id){one(id);repo.deleteById(id);}

}