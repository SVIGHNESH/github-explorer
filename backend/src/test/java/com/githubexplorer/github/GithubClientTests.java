package com.githubexplorer.github;

import java.io.IOException;
import java.time.Instant;

import com.githubexplorer.error.ErrorCode;
import com.githubexplorer.error.GithubException;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.restclient.test.autoconfigure.RestClientTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.test.web.client.ResponseCreator;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowableOfType;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withException;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

@RestClientTest(GithubClient.class)
@EnableConfigurationProperties(GithubProperties.class)
class GithubClientTests {

	private static final String USER_URL = "https://api.github.com/users/octocat";

	@Autowired
	private GithubClient client;

	@Autowired
	private MockRestServiceServer server;

	@Test
	void readsUser() {
		server.expect(requestTo(USER_URL)).andRespond(withSuccess("""
				{"login": "octocat", "name": null, "public_repos": 8, "followers": 3, "following": 1,
				 "created_at": "2011-01-25T18:44:36Z", "a_field_we_do_not_use": true}
				""", MediaType.APPLICATION_JSON));

		GithubUser user = client.getUser("octocat");

		assertThat(user.login()).isEqualTo("octocat");
		assertThat(user.name()).isNull();
		assertThat(user.publicRepos()).isEqualTo(8);
		assertThat(user.createdAt()).isEqualTo("2011-01-25T18:44:36Z");
	}

	@Test
	void readsEveryRepoPage() {
		expectRepoPage(1, "first");
		expectRepoPage(2, "second");

		assertThat(client.getRepos(userWithRepos(101))).extracting(GithubRepo::name).containsExactly("first", "second");
		server.verify();
	}

	@Test
	void stopsAtThePageLimit() {
		expectRepoPage(1, "a");
		expectRepoPage(2, "b");
		expectRepoPage(3, "c");

		assertThat(client.getRepos(userWithRepos(5000))).hasSize(3);
		server.verify();
	}

	@Test
	void skipsTheRepoRequestWhenThereAreNone() {
		assertThat(client.getRepos(userWithRepos(0))).isEmpty();
	}

	@Test
	void mapsMissingUser() {
		assertThat(failWith(withStatus(HttpStatus.NOT_FOUND)).code()).isEqualTo(ErrorCode.USER_NOT_FOUND);
	}

	@Test
	void mapsExhaustedRateLimitWithItsResetTime() {
		HttpHeaders headers = new HttpHeaders();
		headers.set("X-RateLimit-Remaining", "0");
		headers.set("X-RateLimit-Reset", "1700000000");

		GithubException ex = failWith(withStatus(HttpStatus.FORBIDDEN).headers(headers));

		assertThat(ex.code()).isEqualTo(ErrorCode.RATE_LIMITED);
		assertThat(ex.retryAt()).isEqualTo(Instant.ofEpochSecond(1700000000));
	}

	@Test
	void mapsSecondaryRateLimitWithRetryAfter() {
		HttpHeaders headers = new HttpHeaders();
		headers.set(HttpHeaders.RETRY_AFTER, "60");

		GithubException ex = failWith(withStatus(HttpStatus.TOO_MANY_REQUESTS).headers(headers));

		assertThat(ex.code()).isEqualTo(ErrorCode.RATE_LIMITED);
		assertThat(ex.retryAt()).isAfter(Instant.now().plusSeconds(50));
	}

	@Test
	void treatsOtherForbiddenResponsesAsUnavailable() {
		assertThat(failWith(withStatus(HttpStatus.FORBIDDEN)).code()).isEqualTo(ErrorCode.GITHUB_UNAVAILABLE);
	}

	@Test
	void mapsServerErrors() {
		assertThat(failWith(withStatus(HttpStatus.SERVICE_UNAVAILABLE)).code())
			.isEqualTo(ErrorCode.GITHUB_UNAVAILABLE);
	}

	@Test
	void mapsConnectionFailures() {
		assertThat(failWith(withException(new IOException("timed out"))).code())
			.isEqualTo(ErrorCode.GITHUB_UNAVAILABLE);
	}

	private GithubException failWith(ResponseCreator response) {
		server.expect(requestTo(USER_URL)).andRespond(response);
		return catchThrowableOfType(GithubException.class, () -> client.getUser("octocat"));
	}

	private void expectRepoPage(int page, String repoName) {
		server.expect(requestTo(USER_URL + "/repos?per_page=100&page=" + page + "&sort=pushed"))
			.andRespond(withSuccess("""
					[{"name": "%s", "fork": false, "archived": false, "stargazers_count": 0, "forks_count": 0}]
					""".formatted(repoName), MediaType.APPLICATION_JSON));
	}

	private static GithubUser userWithRepos(int count) {
		return new GithubUser("octocat", null, null, null, null, 0, 0, null, null, count, null);
	}

}
