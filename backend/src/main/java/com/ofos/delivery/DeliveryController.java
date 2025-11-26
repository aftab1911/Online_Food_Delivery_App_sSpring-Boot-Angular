package com.ofos.delivery;

import com.ofos.order.Order;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/delivery")
@SecurityRequirement(name = "bearerAuth")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    // Admin: create delivery agent profile for an existing DELIVERY_AGENT user
    @PostMapping("/agents")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DeliveryAgent> createAgent(@Valid @RequestBody DeliveryService.CreateAgentRequest request) {
        return ResponseEntity.ok(deliveryService.createAgent(request));
    }

    // Admin: list all delivery agents
    @GetMapping("/agents")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DeliveryAgent>> getAgents() {
        return ResponseEntity.ok(deliveryService.getAllAgents());
    }

    // Admin: assign order to delivery agent
    @PutMapping("/orders/{orderId}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Order> assignOrder(@PathVariable Long orderId,
                                             @RequestParam Long agentId) {
        return ResponseEntity.ok(deliveryService.assignOrder(orderId, agentId));
    }
}
