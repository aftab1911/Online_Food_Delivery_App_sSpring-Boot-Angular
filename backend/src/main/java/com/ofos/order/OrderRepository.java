package com.ofos.order;

import com.ofos.delivery.DeliveryAgent;
import com.ofos.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomer(User customer);
    List<Order> findByDeliveryAgent(DeliveryAgent deliveryAgent);
}
