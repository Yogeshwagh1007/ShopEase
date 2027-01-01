package com.shopease.category;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
@RestController @RequestMapping("/api/categories")
public class CategoryController {
 private final CategoryRepository repo;
 public CategoryController(CategoryRepository repo) { this.repo=repo; }
 public record CategoryInput(@NotBlank String name) {}
 @GetMapping public List<Category> all() { return repo.findAll(); }
 @GetMapping("/{id}") public Category one(@PathVariable Long id) { return repo.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Category not found")); }
 @PostMapping public ResponseEntity<Category> create(@Valid @RequestBody CategoryInput input) {
   String name=input.name().trim();
   if(repo.findByNameIgnoreCase(name).isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Category already exists");
   return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(new Category(name)));
 }
 @PutMapping("/{id}") public Category update(@PathVariable Long id,@Valid @RequestBody CategoryInput input) {
   Category category=one(id); String name=input.name().trim();
   repo.findByNameIgnoreCase(name).ifPresent(other->{if(!other.id.equals(id)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Category already exists");});
   category.name=name; return repo.save(category);
 }
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id) { Category c=one(id); repo.delete(c); return ResponseEntity.noContent().build(); }
}
