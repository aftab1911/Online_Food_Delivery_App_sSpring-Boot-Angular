package com.ofos.address;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import javax.validation.constraints.NotBlank;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/addresses")
@SecurityRequirement(name = "bearerAuth")
public class AddressController {

    private final AddressService addressService;

    public AddressController(AddressService addressService) {
        this.addressService = addressService;
    }

    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('ADMIN','CUSTOMER','DELIVERY_AGENT')")
    public ResponseEntity<List<AddressResponse>> getMyAddresses() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        List<Address> addresses = addressService.getMyAddresses(username);
        return ResponseEntity.ok(addresses.stream().map(AddressResponse::from).collect(Collectors.toList()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','CUSTOMER','DELIVERY_AGENT')")
    public ResponseEntity<AddressResponse> createAddress(@Valid @RequestBody AddressRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Address toCreate = request.toEntity();
        Address saved = addressService.createAddress(username, toCreate);
        return ResponseEntity.ok(AddressResponse.from(saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','CUSTOMER','DELIVERY_AGENT')")
    public ResponseEntity<AddressResponse> updateAddress(@PathVariable("id") Long id,
                                                         @Valid @RequestBody AddressRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Address updated = addressService.updateAddress(username, id, request.toEntity());
        return ResponseEntity.ok(AddressResponse.from(updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','CUSTOMER','DELIVERY_AGENT')")
    public ResponseEntity<Void> deleteAddress(@PathVariable("id") Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        addressService.deleteAddress(username, id);
        return ResponseEntity.noContent().build();
    }

    public static class AddressRequest {
        @NotBlank
        private String label;
        @NotBlank
        private String line1;
        private String line2;
        @NotBlank
        private String city;
        @NotBlank
        private String state;
        @NotBlank
        private String postalCode;
        private String country;
        private boolean defaultAddress;

        public Address toEntity() {
            Address a = new Address();
            a.setLabel(label);
            a.setLine1(line1);
            a.setLine2(line2);
            a.setCity(city);
            a.setState(state);
            a.setPostalCode(postalCode);
            a.setCountry(country);
            a.setDefaultAddress(defaultAddress);
            return a;
        }

        public String getLabel() {
            return label;
        }

        public void setLabel(String label) {
            this.label = label;
        }

        public String getLine1() {
            return line1;
        }

        public void setLine1(String line1) {
            this.line1 = line1;
        }

        public String getLine2() {
            return line2;
        }

        public void setLine2(String line2) {
            this.line2 = line2;
        }

        public String getCity() {
            return city;
        }

        public void setCity(String city) {
            this.city = city;
        }

        public String getState() {
            return state;
        }

        public void setState(String state) {
            this.state = state;
        }

        public String getPostalCode() {
            return postalCode;
        }

        public void setPostalCode(String postalCode) {
            this.postalCode = postalCode;
        }

        public String getCountry() {
            return country;
        }

        public void setCountry(String country) {
            this.country = country;
        }

        public boolean isDefaultAddress() {
            return defaultAddress;
        }

        public void setDefaultAddress(boolean defaultAddress) {
            this.defaultAddress = defaultAddress;
        }
    }

    public static class AddressResponse {
        private Long id;
        private String label;
        private String line1;
        private String line2;
        private String city;
        private String state;
        private String postalCode;
        private String country;
        private boolean defaultAddress;

        public static AddressResponse from(Address a) {
            AddressResponse resp = new AddressResponse();
            resp.id = a.getId();
            resp.label = a.getLabel();
            resp.line1 = a.getLine1();
            resp.line2 = a.getLine2();
            resp.city = a.getCity();
            resp.state = a.getState();
            resp.postalCode = a.getPostalCode();
            resp.country = a.getCountry();
            resp.defaultAddress = a.isDefaultAddress();
            return resp;
        }

        public Long getId() {
            return id;
        }

        public String getLabel() {
            return label;
        }

        public String getLine1() {
            return line1;
        }

        public String getLine2() {
            return line2;
        }

        public String getCity() {
            return city;
        }

        public String getState() {
            return state;
        }

        public String getPostalCode() {
            return postalCode;
        }

        public String getCountry() {
            return country;
        }

        public boolean isDefaultAddress() {
            return defaultAddress;
        }
    }
}
