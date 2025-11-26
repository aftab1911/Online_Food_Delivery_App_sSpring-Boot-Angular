package com.ofos.cart;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotNull;

@RestController
@RequestMapping("/api/cart")
@SecurityRequirement(name = "bearerAuth")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CartResponse> getMyCart() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Cart cart = cartService.getMyCart(username);
        return ResponseEntity.ok(toResponse(cart));
    }

    @PostMapping("/add")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CartResponse> addToCart(@Valid @RequestBody AddToCartRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Cart cart = cartService.addItem(username, request.getMenuItemId(), request.getQuantity());
        return ResponseEntity.ok(toResponse(cart));
    }

    @PutMapping("/update")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CartResponse> updateCartItem(@Valid @RequestBody UpdateCartRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Cart cart = cartService.updateItem(username, request.getCartItemId(), request.getQuantity());
        return ResponseEntity.ok(toResponse(cart));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Void> removeCartItem(@PathVariable("id") Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        cartService.removeItem(username, id);
        return ResponseEntity.noContent().build();
    }

    private CartResponse toResponse(Cart cart) {
        CartResponse resp = new CartResponse();
        resp.setId(cart.getId());
        resp.setItems(cart.getItems().stream().map(item -> {
            CartItemResponse cir = new CartItemResponse();
            cir.setId(item.getId());
            cir.setQuantity(item.getQuantity());
            cir.setPrice(item.getPrice());

            MenuItemSummary mi = new MenuItemSummary();
            mi.setId(item.getMenuItem().getId());
            mi.setName(item.getMenuItem().getName());
            mi.setPrice(item.getMenuItem().getPrice());
            mi.setVeg(item.getMenuItem().getVeg());
            mi.setDescription(item.getMenuItem().getDescription());

            cir.setMenuItem(mi);
            return cir;
        }).collect(java.util.stream.Collectors.toList()));
        return resp;
    }

    public static class AddToCartRequest {
        @NotNull
        private Long menuItemId;
        @NotNull
        @Min(1)
        private Integer quantity;

        public Long getMenuItemId() {
            return menuItemId;
        }

        public void setMenuItemId(Long menuItemId) {
            this.menuItemId = menuItemId;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }
    }

    public static class UpdateCartRequest {
        @NotNull
        private Long cartItemId;
        @NotNull
        @Min(1)
        private Integer quantity;

        public Long getCartItemId() {
            return cartItemId;
        }

        public void setCartItemId(Long cartItemId) {
            this.cartItemId = cartItemId;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }
    }

    // DTOs used by the frontend so we don't expose JPA internals directly
    public static class CartResponse {
        private Long id;
        private java.util.List<CartItemResponse> items;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public java.util.List<CartItemResponse> getItems() {
            return items;
        }

        public void setItems(java.util.List<CartItemResponse> items) {
            this.items = items;
        }
    }

    public static class CartItemResponse {
        private Long id;
        private Integer quantity;
        private Double price;
        private MenuItemSummary menuItem;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }

        public Double getPrice() {
            return price;
        }

        public void setPrice(Double price) {
            this.price = price;
        }

        public MenuItemSummary getMenuItem() {
            return menuItem;
        }

        public void setMenuItem(MenuItemSummary menuItem) {
            this.menuItem = menuItem;
        }
    }

    public static class MenuItemSummary {
        private Long id;
        private String name;
        private Double price;
        private Boolean veg;
        private String description;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public Double getPrice() {
            return price;
        }

        public void setPrice(Double price) {
            this.price = price;
        }

        public Boolean getVeg() {
            return veg;
        }

        public void setVeg(Boolean veg) {
            this.veg = veg;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }
    }
}
