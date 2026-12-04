package com.ruchi.lifeos;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class LifeosApplication {

	public static void main(String[] args) {
		SpringApplication.run(LifeosApplication.class, args);
	}

}
