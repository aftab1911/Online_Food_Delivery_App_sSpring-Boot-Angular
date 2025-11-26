package com.ofos.menu;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@SecurityRequirement(name = "bearerAuth")
public class MenuItemController {

    private final MenuItemService menuItemService;

    public MenuItemController(MenuItemService menuItemService) {
        this.menuItemService = menuItemService;
    }

    // POST /api/restaurants/{id}/items - Admin only
    @PostMapping("/api/restaurants/{id}/items")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MenuItem> addMenuItem(@PathVariable("id") Long restaurantId,
                                                @Valid @RequestBody MenuItem menuItem) {
        return ResponseEntity.ok(menuItemService.addItemToRestaurant(restaurantId, menuItem));
    }

    // GET /api/restaurants/{id}/items - public
    @GetMapping("/api/restaurants/{id}/items")
    public ResponseEntity<List<MenuItem>> getMenuItems(@PathVariable("id") Long restaurantId) {
        return ResponseEntity.ok(menuItemService.getItemsForRestaurant(restaurantId));
    }

    // PUT /api/items/{itemId} - Admin only
    @PutMapping("/api/items/{itemId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MenuItem> updateMenuItem(@PathVariable Long itemId,
                                                   @Valid @RequestBody MenuItem menuItem) {
        return ResponseEntity.ok(menuItemService.updateItem(itemId, menuItem));
    }

    // DELETE /api/items/{itemId} - Admin only
    @DeleteMapping("/api/items/{itemId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteMenuItem(@PathVariable Long itemId) {
        menuItemService.deleteItem(itemId);
        return ResponseEntity.noContent().build();
    }
}
