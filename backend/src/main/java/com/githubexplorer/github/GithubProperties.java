package com.githubexplorer.github;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.StringUtils;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("github")
public record GithubProperties(@NotBlank String baseUrl, String token, @Min(1) int maxRepoPages) {

	boolean hasToken() {
		return StringUtils.hasText(token);
	}

}
