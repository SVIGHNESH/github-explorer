package com.githubexplorer.github;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonProperty;

/** The fields we use from GitHub's {@code GET /users/{username}/repos} response. */
public record GithubRepo(
		String name,
		String description,
		String language,
		boolean fork,
		boolean archived,
		@JsonProperty("html_url") String htmlUrl,
		@JsonProperty("stargazers_count") int stars,
		@JsonProperty("forks_count") int forks,
		@JsonProperty("created_at") Instant createdAt,
		@JsonProperty("pushed_at") Instant pushedAt) {
}
