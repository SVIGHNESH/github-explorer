package com.githubexplorer.github;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

import com.githubexplorer.error.ErrorCode;
import com.githubexplorer.error.GithubException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Calls the GitHub REST API and turns every failure into a {@link GithubException}, so
 * callers never deal with HTTP details.
 */
@Component
public class GithubClient {

	static final int PAGE_SIZE = 100;

	private static final Logger log = LoggerFactory.getLogger(GithubClient.class);

	private final RestClient http;

	private final int maxRepoPages;

	GithubClient(RestClient.Builder builder, GithubProperties properties) {
		builder.baseUrl(properties.baseUrl())
			.defaultHeader(HttpHeaders.ACCEPT, "application/vnd.github+json")
			.defaultHeader(HttpHeaders.USER_AGENT, "github-explorer")
			.defaultStatusHandler(HttpStatusCode::isError, (request, response) -> {
				throw toException(response.getStatusCode(), response.getHeaders());
			});
		if (properties.hasToken()) {
			builder.defaultHeaders((headers) -> headers.setBearerAuth(properties.token()));
		}
		this.http = builder.build();
		this.maxRepoPages = properties.maxRepoPages();
	}

	public GithubUser getUser(String username) {
		return call(() -> http.get().uri("/users/{username}", username).retrieve().body(GithubUser.class));
	}

	/**
	 * Returns the user's public repositories, most recently pushed first. Very large
	 * accounts are cut off after the configured number of pages to protect the rate limit.
	 */
	public List<GithubRepo> getRepos(GithubUser user) {
		int pages = Math.min(Math.ceilDiv(user.publicRepos(), PAGE_SIZE), maxRepoPages);
		List<GithubRepo> repos = new ArrayList<>();
		for (int page = 1; page <= pages; page++) {
			repos.addAll(getRepoPage(user.login(), page));
		}
		return repos;
	}

	private List<GithubRepo> getRepoPage(String username, int page) {
		return call(() -> http.get()
			.uri("/users/{username}/repos?per_page={size}&page={page}&sort=pushed", username, PAGE_SIZE, page)
			.retrieve()
			.body(new ParameterizedTypeReference<List<GithubRepo>>() {
			}));
	}

	private static <T> T call(Supplier<T> request) {
		try {
			T body = request.get();
			if (body == null) {
				throw new GithubException(ErrorCode.GITHUB_UNAVAILABLE);
			}
			return body;
		}
		catch (RestClientException ex) {
			// Timeouts, connection failures and unreadable responses.
			log.warn("GitHub request failed", ex);
			throw new GithubException(ErrorCode.GITHUB_UNAVAILABLE);
		}
	}

	private static GithubException toException(HttpStatusCode status, HttpHeaders headers) {
		if (status.isSameCodeAs(HttpStatus.NOT_FOUND)) {
			return new GithubException(ErrorCode.USER_NOT_FOUND);
		}
		if (isRateLimited(status, headers)) {
			return new GithubException(ErrorCode.RATE_LIMITED, retryAt(headers));
		}
		log.warn("GitHub responded with {}", status);
		return new GithubException(ErrorCode.GITHUB_UNAVAILABLE);
	}

	/** GitHub signals rate limiting with 429, or with 403 plus one of these headers. */
	private static boolean isRateLimited(HttpStatusCode status, HttpHeaders headers) {
		if (status.isSameCodeAs(HttpStatus.TOO_MANY_REQUESTS)) {
			return true;
		}
		return status.isSameCodeAs(HttpStatus.FORBIDDEN)
				&& ("0".equals(headers.getFirst("X-RateLimit-Remaining"))
						|| headers.getFirst(HttpHeaders.RETRY_AFTER) != null);
	}

	private static Instant retryAt(HttpHeaders headers) {
		Long retryAfter = parseLong(headers.getFirst(HttpHeaders.RETRY_AFTER));
		if (retryAfter != null) {
			return Instant.now().plusSeconds(retryAfter);
		}
		Long reset = parseLong(headers.getFirst("X-RateLimit-Reset"));
		return (reset != null) ? Instant.ofEpochSecond(reset) : null;
	}

	private static Long parseLong(String value) {
		try {
			return (value != null) ? Long.valueOf(value) : null;
		}
		catch (NumberFormatException ex) {
			return null;
		}
	}

}
