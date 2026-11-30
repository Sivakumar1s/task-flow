
package com.task_management.service;

import com.task_management.config.BootstrapProperties;
import com.task_management.dto.BootstrapAdminRequest;
import com.task_management.dto.UserResponse;
import com.task_management.entity.User;
import com.task_management.enums.Role;
import com.task_management.repository.UserRepository;
import com.task_management.security.Emails;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Service
@RequiredArgsConstructor
public class AdminBootstrapService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final BootstrapProperties bootstrapProperties;
    private final UserService userService;

    @Transactional
    public UserResponse createInitialAdmin(BootstrapAdminRequest request) {

        if (userRepository.existsByRole(Role.ADMIN)) {
            throw new IllegalStateException(
                    "Admin account already exists. Bootstrap is disabled.");
        }

        if (!secretsMatch(
                request.getBootstrapSecret(),
                bootstrapProperties.getSecret())) {

            throw new SecurityException("Invalid bootstrap secret");
        }

        String email = Emails.normalize(request.getEmail());

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered");
        }

        User admin = new User();

        admin.setUsername(request.getUsername().trim());
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(request.getPassword()));
        admin.setRole(Role.ADMIN);
        admin.setDepartment(null);

        User savedAdmin = userRepository.save(admin);

        return userService.toResponse(savedAdmin);
    }

    private boolean secretsMatch(String supplied, String expected) {

        if (supplied == null || expected == null) {
            return false;
        }

        return MessageDigest.isEqual(
                supplied.getBytes(StandardCharsets.UTF_8),
                expected.getBytes(StandardCharsets.UTF_8)
        );
    }
}
