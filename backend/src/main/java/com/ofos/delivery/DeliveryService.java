package com.ofos.delivery;

import com.ofos.order.Order;
import com.ofos.order.OrderRepository;
import com.ofos.security.Role;
import com.ofos.user.User;
import com.ofos.user.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DeliveryService {

    private final DeliveryAgentRepository deliveryAgentRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;

    public DeliveryService(DeliveryAgentRepository deliveryAgentRepository,
                           UserRepository userRepository,
                           OrderRepository orderRepository,
                           PasswordEncoder passwordEncoder) {
        this.deliveryAgentRepository = deliveryAgentRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public DeliveryAgent createAgent(CreateAgentRequest request) {
        User user = resolveOrCreateUser(request);

        if (user.getRole() != Role.ROLE_DELIVERY_AGENT) {
            throw new RuntimeException("User must have DELIVERY_AGENT role");
        }

        deliveryAgentRepository.findByUser(user).ifPresent(existing -> {
            throw new RuntimeException("Delivery agent already exists for user " + user.getUsername());
        });

        DeliveryAgent agent = new DeliveryAgent(user, request.getName(), request.getPhone(), request.getVehicleNumber());
        return deliveryAgentRepository.save(agent);
    }

    private User resolveOrCreateUser(CreateAgentRequest request) {
        if (request.getUserId() != null) {
            return userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found with id " + request.getUserId()));
        }

        if (request.getUsername() == null || request.getEmail() == null || request.getPassword() == null) {
            throw new RuntimeException("Provide userId or username/email/password to create a delivery agent");
        }

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.ROLE_DELIVERY_AGENT);
        return userRepository.save(user);
    }

    public List<DeliveryAgent> getAllAgents() {
        return deliveryAgentRepository.findAll();
    }

    public Order assignOrder(Long orderId, Long agentId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id " + orderId));
        DeliveryAgent agent = deliveryAgentRepository.findById(agentId)
                .orElseThrow(() -> new RuntimeException("Delivery agent not found with id " + agentId));
        order.setDeliveryAgent(agent);
        return orderRepository.save(order);
    }

    // DTO
    public static class CreateAgentRequest {
        private Long userId;
        private String name;
        private String phone;
        private String vehicleNumber;
        private String username;
        private String email;
        private String password;

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getVehicleNumber() {
            return vehicleNumber;
        }

        public void setVehicleNumber(String vehicleNumber) {
            this.vehicleNumber = vehicleNumber;
        }

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }
}
