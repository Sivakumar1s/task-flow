package com.task_management.config;

import lombok.Getter;
import lombok.Setter;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Getter
@Setter
@Configuration
public class BootstrapProperties {

    @Value("${app.bootstrap.secret}")
    private String secret;
}