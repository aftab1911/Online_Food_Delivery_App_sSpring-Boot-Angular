package com.ofos.menu;

import com.ofos.restaurant.Restaurant;
import com.ofos.restaurant.RestaurantService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MenuItemService {

    private final MenuItemRepository menuItemRepository;
    private final RestaurantService restaurantService;

    public MenuItemService(MenuItemRepository menuItemRepository, RestaurantService restaurantService) {
        this.menuItemRepository = menuItemRepository;
        this.restaurantService = restaurantService;
    }

    public MenuItem addItemToRestaurant(Long restaurantId, MenuItem item) {
        Restaurant restaurant = restaurantService.findById(restaurantId);
        item.setId(null);
        item.setRestaurant(restaurant);
        return menuItemRepository.save(item);
    }

    public List<MenuItem> getItemsForRestaurant(Long restaurantId) {
        Restaurant restaurant = restaurantService.findById(restaurantId);
        return menuItemRepository.findByRestaurant(restaurant);
    }

    public MenuItem updateItem(Long itemId, MenuItem updated) {
        MenuItem existing = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Menu item not found with id " + itemId));
        existing.setName(updated.getName());
        existing.setPrice(updated.getPrice());
        existing.setVeg(updated.getVeg());
        existing.setDescription(updated.getDescription());
        existing.setImageUrl(updated.getImageUrl());
        return menuItemRepository.save(existing);
    }

    public void deleteItem(Long itemId) {
        menuItemRepository.deleteById(itemId);
    }
}
