package com.ofos.order;

import com.ofos.cart.Cart;
import com.ofos.cart.CartItem;
import com.ofos.cart.CartRepository;
import com.ofos.delivery.DeliveryAgent;
import com.ofos.menu.MenuItem;
import com.ofos.menu.MenuItemRepository;
import com.ofos.restaurant.Restaurant;
import com.ofos.restaurant.RestaurantRepository;
import com.ofos.user.User;
import com.ofos.user.UserRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;
    private final com.ofos.delivery.DeliveryAgentRepository deliveryAgentRepository;
    private final CartRepository cartRepository;

    public OrderService(OrderRepository orderRepository,
                        MenuItemRepository menuItemRepository,
                        RestaurantRepository restaurantRepository,
                        UserRepository userRepository,
                        com.ofos.delivery.DeliveryAgentRepository deliveryAgentRepository,
                        CartRepository cartRepository) {
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
        this.restaurantRepository = restaurantRepository;
        this.userRepository = userRepository;
        this.deliveryAgentRepository = deliveryAgentRepository;
        this.cartRepository = cartRepository;
    }

    public Order placeOrder(String username, OrderRequest request) {
        User customer = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
                .orElseThrow(() -> new RuntimeException("Restaurant not found with id " + request.getRestaurantId()));

        Order order = new Order();
        order.setCustomer(customer);
        order.setRestaurant(restaurant);
        order.setDeliveryAddress(normalizeDeliveryAddress(request.getDeliveryAddress()));

        List<OrderItem> items = new ArrayList<>();
        double total = 0.0;

        for (OrderItemRequest itemReq : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new RuntimeException("Menu item not found with id " + itemReq.getMenuItemId()));
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setMenuItem(menuItem);
            orderItem.setQuantity(itemReq.getQuantity());
            orderItem.setPrice(menuItem.getPrice());
            items.add(orderItem);
            total += menuItem.getPrice() * itemReq.getQuantity();
        }

        order.setItems(items);
        order.setTotalAmount(total);
        order.setStatus(OrderStatus.PLACED);

        return orderRepository.save(order);
    }

    public List<Order> getMyOrders(String username) {
        User customer = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
        return orderRepository.findByCustomer(customer);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public List<Order> getOrdersForDeliveryAgent(String username) {
        User agentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        DeliveryAgent agent = deliveryAgentRepository.findByUser(agentUser)
                .orElseThrow(() -> new RuntimeException("Delivery agent not found for user " + username));

        return orderRepository.findByDeliveryAgent(agent);
    }

    public Order getOrderById(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id " + orderId));
    }

    public Order placeOrderFromCart(String username, String deliveryAddress) {
        User customer = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        Cart cart = cartRepository.findByUser(customer)
                .orElseThrow(() -> new RuntimeException("Cart is empty"));

        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        // Assume all items are from the same restaurant, enforce it
        Restaurant restaurant = cart.getItems().get(0).getMenuItem().getRestaurant();
        Long restaurantId = restaurant.getId();
        boolean singleRestaurant = cart.getItems().stream()
                .allMatch(i -> i.getMenuItem().getRestaurant().getId().equals(restaurantId));
        if (!singleRestaurant) {
            throw new RuntimeException("All cart items must be from the same restaurant to place an order");
        }

        Order order = new Order();
        order.setCustomer(customer);
        order.setRestaurant(restaurant);
        order.setDeliveryAddress(normalizeDeliveryAddress(deliveryAddress));

        List<OrderItem> items = new ArrayList<>();
        double total = 0.0;

        for (CartItem cartItem : cart.getItems()) {
            MenuItem menuItem = cartItem.getMenuItem();
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setMenuItem(menuItem);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(cartItem.getPrice());
            items.add(orderItem);
            total += cartItem.getPrice() * cartItem.getQuantity();
        }

        order.setItems(items);
        order.setTotalAmount(total);
        order.setStatus(OrderStatus.PLACED);

        Order saved = orderRepository.save(order);

        // clear cart after placing order
        cart.getItems().clear();
        cartRepository.save(cart);

        return saved;
    }

    private String normalizeDeliveryAddress(String deliveryAddress) {
        if (deliveryAddress == null) {
            throw new RuntimeException("Delivery address is required");
        }
        String trimmed = deliveryAddress.trim();
        if (trimmed.isEmpty()) {
            throw new RuntimeException("Delivery address is required");
        }
        return trimmed;
    }

    public Order updateStatus(Long orderId, OrderStatus status) {
        Order order = getOrderById(orderId);
        order.setStatus(status);
        return orderRepository.save(order);
    }

    // DTOs
    public static class OrderRequest {
        private Long restaurantId;
        private String deliveryAddress;
        private List<OrderItemRequest> items;

        public Long getRestaurantId() {
            return restaurantId;
        }

        public void setRestaurantId(Long restaurantId) {
            this.restaurantId = restaurantId;
        }

        public String getDeliveryAddress() {
            return deliveryAddress;
        }

        public void setDeliveryAddress(String deliveryAddress) {
            this.deliveryAddress = deliveryAddress;
        }

        public List<OrderItemRequest> getItems() {
            return items;
        }

        public void setItems(List<OrderItemRequest> items) {
            this.items = items;
        }
    }

    public static class OrderItemRequest {
        private Long menuItemId;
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
}
