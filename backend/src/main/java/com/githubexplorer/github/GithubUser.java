package com.githubexplorer.github;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonProperty;

/** The fields we use from GitHub's {@code GET /users/{username}} response. */
public record GithubUser(
		String login,
		String name,
		String bio,
		String location,
		String blog,
		int followers,
		int following,
		@JsonProperty("avatar_url") String avatarUrl,
		@JsonProperty("html_url") String htmlUrl,
		@JsonProperty("public_repos") int publicRepos,
		@JsonProperty("created_at") Instant createdAt) {
}
