package com.githubexplorer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class GithubExplorerApplication {

	public static void main(String[] args) {
		SpringApplication.run(GithubExplorerApplication.class, args);
	}

}
