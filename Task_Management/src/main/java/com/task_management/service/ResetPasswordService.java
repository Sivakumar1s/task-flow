
package com.task_management.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.task_management.dto.ResetPasswordRequest;
import com.task_management.entity.PasswordResetToken;
import com.task_management.entity.User;
import com.task_management.repository.PasswordResetTokenRepository;
import com.task_management.repository.UserRepository;

@Service
public class ResetPasswordService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetTokenRepository tokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public String resetPassword(ResetPasswordRequest request) {

        // Check whether passwords match
        if (!request.getNewPassword()
                .equals(request.getConfirmPassword())) {

            throw new IllegalArgumentException(
                    "New password and confirm password do not match"
            );
        }

        // Hash the received token
        String tokenHash = hashToken(request.getToken());

        // Find the token in the database
        Optional<PasswordResetToken> tokenOptional =
                tokenRepository.findByTokenHash(tokenHash);

        if (tokenOptional.isEmpty()) {
            throw new IllegalArgumentException(
                    "Invalid password reset link"
            );
        }

        PasswordResetToken resetToken = tokenOptional.get();

        // Check whether token was already used
        if (resetToken.isUsed()) {
            throw new IllegalArgumentException(
                    "This password reset link has already been used"
            );
        }

        // Check token expiry
        if (resetToken.getExpiryTime()
                .isBefore(LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "Password reset link has expired"
            );
        }

        // Find the user
        User user = userRepository.findById(resetToken.getUserId())
        		.orElseThrow(() ->
                new IllegalArgumentException("User not found")
        );

        // Encode the new password
        user.setPassword(passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);

        // Mark token as used
        resetToken.setUsed(true);

        tokenRepository.save(resetToken);

        return "Password reset successfully";
    }

    private String hashToken(String token) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hashedBytes = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hashedBytes);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Unable to hash reset token", e
            );
        }
    }
}
