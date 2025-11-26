package com.ofos.admin;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/analytics")
@SecurityRequirement(name = "bearerAuth")
public class AdminAnalyticsController {

    private final AdminAnalyticsService analyticsService;

    public AdminAnalyticsController(AdminAnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    // GET /api/admin/analytics/summary
    @GetMapping("/summary")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminAnalyticsService.Summary> getSummary() {
        return ResponseEntity.ok(analyticsService.getSummary());
    }

    // GET /api/admin/analytics/top-restaurants
    @GetMapping("/top-restaurants")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AdminAnalyticsService.TopRestaurant>> getTopRestaurants() {
        return ResponseEntity.ok(analyticsService.getTopRestaurants(5));
    }
}
