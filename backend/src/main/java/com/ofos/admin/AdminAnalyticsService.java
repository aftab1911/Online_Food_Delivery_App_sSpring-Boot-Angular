package com.ofos.admin;

import com.ofos.order.Order;
import com.ofos.order.OrderRepository;
import com.ofos.restaurant.Restaurant;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminAnalyticsService {

    private final OrderRepository orderRepository;

    public AdminAnalyticsService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public Summary getSummary() {
        List<Order> orders = orderRepository.findAll();

        long totalOrders = orders.size();
        double totalRevenue = orders.stream()
                .map(Order::getTotalAmount)
                .filter(amount -> amount != null)
                .mapToDouble(Double::doubleValue)
                .sum();

        long totalRestaurants = orders.stream()
                .map(Order::getRestaurant)
                .filter(r -> r != null)
                .map(Restaurant::getId)
                .distinct()
                .count();

        Summary summary = new Summary();
        summary.setTotalOrders(totalOrders);
        summary.setTotalRevenue(totalRevenue);
        summary.setTotalRestaurants(totalRestaurants);
        return summary;
    }

    public List<TopRestaurant> getTopRestaurants(int limit) {
        List<Order> orders = orderRepository.findAll();

        Map<Restaurant, Double> revenueByRestaurant = orders.stream()
                .filter(o -> o.getRestaurant() != null)
                .collect(Collectors.groupingBy(
                        Order::getRestaurant,
                        Collectors.summingDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0.0)
                ));

        Map<Restaurant, Long> countByRestaurant = orders.stream()
                .filter(o -> o.getRestaurant() != null)
                .collect(Collectors.groupingBy(
                        Order::getRestaurant,
                        Collectors.counting()
                ));

        return revenueByRestaurant.entrySet().stream()
                .map(entry -> {
                    Restaurant r = entry.getKey();
                    Double revenue = entry.getValue();
                    Long count = countByRestaurant.getOrDefault(r, 0L);
                    TopRestaurant dto = new TopRestaurant();
                    dto.setRestaurantId(r.getId());
                    dto.setName(r.getName());
                    dto.setTotalRevenue(revenue);
                    dto.setOrderCount(count);
                    return dto;
                })
                .sorted(Comparator.comparingDouble(TopRestaurant::getTotalRevenue).reversed())
                .limit(limit)
                .collect(Collectors.toList());
    }

    // DTOs
    public static class Summary {
        private long totalOrders;
        private double totalRevenue;
        private long totalRestaurants;

        public long getTotalOrders() {
            return totalOrders;
        }

        public void setTotalOrders(long totalOrders) {
            this.totalOrders = totalOrders;
        }

        public double getTotalRevenue() {
            return totalRevenue;
        }

        public void setTotalRevenue(double totalRevenue) {
            this.totalRevenue = totalRevenue;
        }

        public long getTotalRestaurants() {
            return totalRestaurants;
        }

        public void setTotalRestaurants(long totalRestaurants) {
            this.totalRestaurants = totalRestaurants;
        }
    }

    public static class TopRestaurant {
        private Long restaurantId;
        private String name;
        private double totalRevenue;
        private long orderCount;

        public Long getRestaurantId() {
            return restaurantId;
        }

        public void setRestaurantId(Long restaurantId) {
            this.restaurantId = restaurantId;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public double getTotalRevenue() {
            return totalRevenue;
        }

        public void setTotalRevenue(double totalRevenue) {
            this.totalRevenue = totalRevenue;
        }

        public long getOrderCount() {
            return orderCount;
        }

        public void setOrderCount(long orderCount) {
            this.orderCount = orderCount;
        }
    }
}
