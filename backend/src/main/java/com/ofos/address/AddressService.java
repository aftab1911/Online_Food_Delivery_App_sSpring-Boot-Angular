package com.ofos.address;

import com.ofos.user.User;
import com.ofos.user.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(AddressRepository addressRepository, UserRepository userRepository) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }

    public List<Address> getMyAddresses(String username) {
        User user = getUser(username);
        return addressRepository.findByUser(user);
    }

    public Address createAddress(String username, Address address) {
        User user = getUser(username);
        address.setId(null);
        address.setUser(user);
        return addressRepository.save(address);
    }

    public Address updateAddress(String username, Long addressId, Address updated) {
        User user = getUser(username);
        Address existing = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found with id " + addressId));
        if (!existing.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not allowed to modify this address");
        }

        existing.setLabel(updated.getLabel());
        existing.setLine1(updated.getLine1());
        existing.setLine2(updated.getLine2());
        existing.setCity(updated.getCity());
        existing.setState(updated.getState());
        existing.setPostalCode(updated.getPostalCode());
        existing.setCountry(updated.getCountry());
        existing.setDefaultAddress(updated.isDefaultAddress());

        return addressRepository.save(existing);
    }

    public void deleteAddress(String username, Long addressId) {
        User user = getUser(username);
        Address existing = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found with id " + addressId));
        if (!existing.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not allowed to delete this address");
        }
        addressRepository.delete(existing);
    }
}
