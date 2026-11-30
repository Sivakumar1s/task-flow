
package com.task_management.security;

import java.util.Locale;

public final class Emails {

    private Emails() {
        // Prevent object creation
    }

    public static String normalize(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }

        return email.trim().toLowerCase(Locale.ROOT);
    }
}
