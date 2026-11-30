
package com.task_management.service;

import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.task_management.entity.PasswordResetToken;
import com.task_management.entity.User;
import com.task_management.repository.PasswordResetTokenRepository;
import com.task_management.repository.UserRepository;

@Service
public class ForgotPasswordService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetTokenRepository tokenRepository;

    @Autowired
    private EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public String forgotPassword(String email) {

        Optional<User> userOptional = userRepository.findByEmail(email);

        if (userOptional.isEmpty()) {
            return "If the email is registered, a password reset link will be sent.";
        }

        User user = userOptional.get();

        // Generate a secure random token
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String token = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        // Hash the token before storing it
        String tokenHash = hashToken(token);

        // Delete previous reset tokens for this user
        tokenRepository.deleteByUserId(user.getId());

        // Create a new reset token record
        PasswordResetToken resetToken = new PasswordResetToken();

        resetToken.setUserId(user.getId());
        resetToken.setTokenHash(tokenHash);
        resetToken.setExpiryTime(
                LocalDateTime.now().plusMinutes(15)
        );
        resetToken.setUsed(false);

        tokenRepository.save(resetToken);

        // Send reset email
        emailService.sendPasswordResetEmail(
                user.getEmail(), token
        );

        return "If the email is registered, a password reset link will be sent.";
    }

    private String hashToken(String token) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hashedBytes = digest.digest(
                    token.getBytes(java.nio.charset.StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hashedBytes);

        } catch (Exception e) {
            throw new RuntimeException("Unable to hash reset token", e);
        }
    }
}
