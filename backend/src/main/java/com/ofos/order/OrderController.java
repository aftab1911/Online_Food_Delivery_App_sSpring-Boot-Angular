package com.ofos.order;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
@SecurityRequirement(name = "bearerAuth")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // POST /api/orders - place order (Customer)
    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderResponse> placeOrder(@Valid @RequestBody OrderService.OrderRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        return ResponseEntity.ok(OrderResponse.from(orderService.placeOrder(username, request)));
    }

    // POST /api/orders/from-cart - place order using current cart (Customer)
    @PostMapping("/from-cart")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderResponse> placeOrderFromCart(@Valid @RequestBody OrderFromCartRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        return ResponseEntity.ok(OrderResponse.from(orderService.placeOrderFromCart(username, request.getDeliveryAddress())));
    }

    // GET /api/orders/{id} - get single order for tracking
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN') or hasRole('DELIVERY_AGENT')")
    public ResponseEntity<OrderResponse> getOrderById(@PathVariable("id") Long orderId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();

        boolean isAdmin = auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> a.equals("ROLE_ADMIN"));

        boolean isDeliveryAgent = auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> a.equals("ROLE_DELIVERY_AGENT"));

        Order order = orderService.getOrderById(orderId);

        if (!isAdmin) {
            // Customers can only see their own orders
            if (!isDeliveryAgent) {
                if (!order.getCustomer().getUsername().equals(username)) {
                    throw new RuntimeException("You are not allowed to view this order");
                }
            } else {
                // Delivery agents can only see orders assigned to them
                if (order.getDeliveryAgent() == null ||
                        order.getDeliveryAgent().getUser() == null ||
                        !order.getDeliveryAgent().getUser().getUsername().equals(username)) {
                    throw new RuntimeException("You are not allowed to view this order");
                }
            }
        }

        return ResponseEntity.ok(OrderResponse.from(order));
    }

    // GET /api/orders/my - current customer's orders
    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<OrderResponse>> getMyOrders() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        return ResponseEntity.ok(orderService.getMyOrders(username).stream()
                .map(OrderResponse::from)
                .collect(Collectors.toList()));
    }

    // GET /api/orders/admin - all orders for admin
    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders().stream()
                .map(OrderResponse::from)
                .collect(Collectors.toList()));
    }

    // GET /api/orders/delivery/my - orders for logged-in delivery agent
    @GetMapping("/delivery/my")
    @PreAuthorize("hasRole('DELIVERY_AGENT')")
    public ResponseEntity<List<OrderResponse>> getMyDeliveryOrders() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        return ResponseEntity.ok(orderService.getOrdersForDeliveryAgent(username).stream()
                .map(OrderResponse::from)
                .collect(Collectors.toList()));
    }

    // PUT /api/orders/{id}/status - update order status (Admin or Delivery Agent)
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('DELIVERY_AGENT')")
    public ResponseEntity<OrderResponse> updateStatus(@PathVariable("id") Long orderId,
                                              @RequestParam("status") OrderStatus status) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isDeliveryAgent = auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> a.equals("ROLE_DELIVERY_AGENT"));

        if (isDeliveryAgent && !(status == OrderStatus.OUT_FOR_DELIVERY || status == OrderStatus.DELIVERED)) {
            throw new RuntimeException("Delivery agents can only set status to OUT_FOR_DELIVERY or DELIVERED");
        }

        return ResponseEntity.ok(OrderResponse.from(orderService.updateStatus(orderId, status)));
    }

    public static class OrderFromCartRequest {
        private String deliveryAddress;

        public String getDeliveryAddress() {
            return deliveryAddress;
        }

        public void setDeliveryAddress(String deliveryAddress) {
            this.deliveryAddress = deliveryAddress;
        }
    }

    // DTOs to avoid lazy-loading issues on serialization
    public static class OrderResponse {
        private Long id;
        private String deliveryAddress;
        private OrderStatus status;
        private Double totalAmount;
        private java.time.LocalDateTime createdAt;
        private UserSummary customer;
        private RestaurantSummary restaurant;
        private DeliveryAgentSummary deliveryAgent;
        private List<OrderItemSummary> items;

        public static OrderResponse from(Order order) {
            OrderResponse resp = new OrderResponse();
            resp.id = order.getId();
            resp.deliveryAddress = order.getDeliveryAddress();
            resp.status = order.getStatus();
            resp.totalAmount = order.getTotalAmount();
            resp.createdAt = order.getCreatedAt();
            resp.customer = UserSummary.from(order.getCustomer());
            resp.restaurant = RestaurantSummary.from(order.getRestaurant());
            resp.deliveryAgent = DeliveryAgentSummary.from(order.getDeliveryAgent());
            resp.items = order.getItems().stream()
                    .map(OrderItemSummary::from)
                    .collect(Collectors.toList());
            return resp;
        }

        public Long getId() {
            return id;
        }

        public String getDeliveryAddress() {
            return deliveryAddress;
        }

        public OrderStatus getStatus() {
            return status;
        }

        public Double getTotalAmount() {
            return totalAmount;
        }

        public java.time.LocalDateTime getCreatedAt() {
            return createdAt;
        }

        public UserSummary getCustomer() {
            return customer;
        }

        public RestaurantSummary getRestaurant() {
            return restaurant;
        }

        public DeliveryAgentSummary getDeliveryAgent() {
            return deliveryAgent;
        }

        public List<OrderItemSummary> getItems() {
            return items;
        }
    }

    public static class UserSummary {
        private Long id;
        private String username;
        private String email;

        public static UserSummary from(com.ofos.user.User user) {
            if (user == null) {
                return null;
            }
            UserSummary summary = new UserSummary();
            summary.id = user.getId();
            summary.username = user.getUsername();
            summary.email = user.getEmail();
            return summary;
        }

        public Long getId() {
            return id;
        }

        public String getUsername() {
            return username;
        }

        public String getEmail() {
            return email;
        }
    }

    public static class RestaurantSummary {
        private Long id;
        private String name;
        private String cuisine;
        private String address;

        public static RestaurantSummary from(com.ofos.restaurant.Restaurant restaurant) {
            if (restaurant == null) {
                return null;
            }
            RestaurantSummary summary = new RestaurantSummary();
            summary.id = restaurant.getId();
            summary.name = restaurant.getName();
            summary.cuisine = restaurant.getCuisine();
            summary.address = restaurant.getAddress();
            return summary;
        }

        public Long getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public String getCuisine() {
            return cuisine;
        }

        public String getAddress() {
            return address;
        }
    }

    public static class DeliveryAgentSummary {
        private Long id;
        private String name;
        private String phone;
        private String vehicleNumber;
        private UserSummary user;

        public static DeliveryAgentSummary from(com.ofos.delivery.DeliveryAgent agent) {
            if (agent == null) {
                return null;
            }
            DeliveryAgentSummary summary = new DeliveryAgentSummary();
            summary.id = agent.getId();
            summary.name = agent.getName();
            summary.phone = agent.getPhone();
            summary.vehicleNumber = agent.getVehicleNumber();
            summary.user = UserSummary.from(agent.getUser());
            return summary;
        }

        public Long getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public String getPhone() {
            return phone;
        }

        public String getVehicleNumber() {
            return vehicleNumber;
        }

        public UserSummary getUser() {
            return user;
        }
    }

    public static class OrderItemSummary {
        private Long id;
        private Integer quantity;
        private Double price;
        private MenuItemSummary menuItem;

        public static OrderItemSummary from(OrderItem item) {
            OrderItemSummary summary = new OrderItemSummary();
            summary.id = item.getId();
            summary.quantity = item.getQuantity();
            summary.price = item.getPrice();
            summary.menuItem = MenuItemSummary.from(item.getMenuItem());
            return summary;
        }

        public Long getId() {
            return id;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public Double getPrice() {
            return price;
        }

        public MenuItemSummary getMenuItem() {
            return menuItem;
        }
    }

    public static class MenuItemSummary {
        private Long id;
        private String name;
        private Double price;
        private Boolean veg;

        public static MenuItemSummary from(com.ofos.menu.MenuItem menuItem) {
            if (menuItem == null) {
                return null;
            }
            MenuItemSummary summary = new MenuItemSummary();
            summary.id = menuItem.getId();
            summary.name = menuItem.getName();
            summary.price = menuItem.getPrice();
            summary.veg = menuItem.getVeg();
            return summary;
        }

        public Long getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public Double getPrice() {
            return price;
        }

        public Boolean getVeg() {
            return veg;
        }
    }
}
