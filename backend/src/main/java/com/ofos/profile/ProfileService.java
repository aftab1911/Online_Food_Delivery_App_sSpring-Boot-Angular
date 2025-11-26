package com.ofos.profile;

import com.ofos.user.User;
import com.ofos.user.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;

    public ProfileService(ProfileRepository profileRepository, UserRepository userRepository) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    public Profile getOrCreateProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
        return profileRepository.findByUser(user)
                .orElseGet(() -> profileRepository.save(new Profile(user, user.getUsername(), null)));
    }

    public Profile updateProfile(String username, String fullName, String phone) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
        Profile profile = profileRepository.findByUser(user)
                .orElseGet(() -> new Profile(user, fullName, phone));
        profile.setUser(user);
        profile.setFullName(fullName);
        profile.setPhone(phone);
        return profileRepository.save(profile);
    }
}
