package com.ruchi.lifeos.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfiguration {

    @Bean
    OpenAPI lifeOsOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Life OS API")
                        .version("v1")
                        .description("API for job applications, interview feedback, and learning topics."));
    }
}
