package com.ofos.profile;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import javax.validation.constraints.NotBlank;

@RestController
@RequestMapping("/api/profile")
@SecurityRequirement(name = "bearerAuth")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('ADMIN','CUSTOMER','DELIVERY_AGENT')")
    public ResponseEntity<ProfileResponse> getMyProfile() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Profile profile = profileService.getOrCreateProfile(username);
        return ResponseEntity.ok(ProfileResponse.from(profile));
    }

    @PutMapping("/me")
    @PreAuthorize("hasAnyRole('ADMIN','CUSTOMER','DELIVERY_AGENT')")
    public ResponseEntity<ProfileResponse> updateMyProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Profile profile = profileService.updateProfile(username, request.getFullName(), request.getPhone());
        return ResponseEntity.ok(ProfileResponse.from(profile));
    }

    public static class ProfileUpdateRequest {
        @NotBlank
        private String fullName;
        private String phone;

        public String getFullName() {
            return fullName;
        }

        public void setFullName(String fullName) {
            this.fullName = fullName;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }
    }

    public static class ProfileResponse {
        private Long id;
        private String username;
        private String email;
        private String fullName;
        private String phone;

        public static ProfileResponse from(Profile profile) {
            ProfileResponse resp = new ProfileResponse();
            resp.id = profile.getId();
            if (profile.getUser() != null) {
                resp.username = profile.getUser().getUsername();
                resp.email = profile.getUser().getEmail();
            }
            resp.fullName = profile.getFullName();
            resp.phone = profile.getPhone();
            return resp;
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

        public String getFullName() {
            return fullName;
        }

        public String getPhone() {
            return phone;
        }
    }
}
