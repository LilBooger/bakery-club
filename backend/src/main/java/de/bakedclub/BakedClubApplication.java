package de.bakedclub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;

// Kein Login vorgesehen -> kein generiertes Default-Passwort / In-Memory-User
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@ConfigurationPropertiesScan
@EnableScheduling
public class BakedClubApplication {
    public static void main(String[] args) {
        SpringApplication.run(BakedClubApplication.class, args);
    }
}
