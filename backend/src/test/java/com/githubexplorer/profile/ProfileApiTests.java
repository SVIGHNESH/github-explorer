package com.githubexplorer.profile;

import java.time.Instant;
import java.util.List;

import com.githubexplorer.error.ErrorCode;
import com.githubexplorer.error.GithubException;
import com.githubexplorer.github.GithubClient;
import com.githubexplorer.github.GithubRepo;
import com.githubexplorer.github.GithubUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.cache.CacheManager;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.Mockito.times;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Runs the whole application with only the calls to GitHub replaced. */
@SpringBootTest
@AutoConfigureMockMvc
class ProfileApiTests {

	private static final Instant CREATED = Instant.parse("2020-01-01T00:00:00Z");

	@Autowired
	private MockMvc mvc;

	@Autowired
	private CacheManager caches;

	@MockitoBean
	private GithubClient github;

	@BeforeEach
	void clearCache() {
		caches.getCache("profiles").clear();
	}

	@Test
	void returnsProfileWithReposAndLanguages() throws Exception {
		given(github.getUser("octocat")).willReturn(user());
		given(github.getRepos(any())).willReturn(List.of(repo("api", "Java", false), repo("web", "TypeScript", false),
				repo("cli", "Java", false), repo("notes", null, false), repo("linux", "C", true)));

		mvc.perform(get("/api/users/octocat"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.user.login").value("octocat"))
			.andExpect(jsonPath("$.user.createdAt").value("2020-01-01T00:00:00Z"))
			.andExpect(jsonPath("$.repos.length()").value(5))
			.andExpect(jsonPath("$.repos[0].name").value("api"))
			.andExpect(jsonPath("$.languages.length()").value(2))
			.andExpect(jsonPath("$.languages[0].name").value("Java"))
			.andExpect(jsonPath("$.languages[0].repos").value(2))
			.andExpect(jsonPath("$.languages[1].name").value("TypeScript"));
	}

	@Test
	void servesRepeatLookupsFromTheCacheWhateverTheCase() throws Exception {
		given(github.getUser("octocat")).willReturn(user());

		mvc.perform(get("/api/users/octocat")).andExpect(status().isOk());
		mvc.perform(get("/api/users/OctoCat")).andExpect(status().isOk());

		then(github).should(times(1)).getUser("octocat");
	}

	@Test
	void doesNotCacheFailures() throws Exception {
		given(github.getUser("octocat")).willThrow(new GithubException(ErrorCode.GITHUB_UNAVAILABLE))
			.willReturn(user());

		mvc.perform(get("/api/users/octocat"))
			.andExpect(status().isBadGateway())
			.andExpect(jsonPath("$.code").value("GITHUB_UNAVAILABLE"));
		mvc.perform(get("/api/users/octocat")).andExpect(status().isOk());
	}

	@Test
	void reportsMissingUser() throws Exception {
		given(github.getUser("nobody")).willThrow(new GithubException(ErrorCode.USER_NOT_FOUND));

		mvc.perform(get("/api/users/nobody"))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.code").value("USER_NOT_FOUND"));
	}

	@Test
	void reportsWhenARateLimitedClientMayRetry() throws Exception {
		given(github.getUser("octocat")).willThrow(new GithubException(ErrorCode.RATE_LIMITED, CREATED));

		mvc.perform(get("/api/users/octocat"))
			.andExpect(status().isTooManyRequests())
			.andExpect(jsonPath("$.code").value("RATE_LIMITED"))
			.andExpect(jsonPath("$.retryAt").value("2020-01-01T00:00:00Z"));
	}

	@Test
	void rejectsMalformedUsernamesWithoutCallingGithub() throws Exception {
		mvc.perform(get("/api/users/{username}", "not a user"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.code").value("INVALID_USERNAME"));

		then(github).shouldHaveNoInteractions();
	}

	private static GithubUser user() {
		return new GithubUser("octocat", "Octo Cat", null, null, null, 1, 2, "avatar", "url", 5, CREATED);
	}

	private static GithubRepo repo(String name, String language, boolean fork) {
		return new GithubRepo(name, null, language, fork, false, "url", 0, 0, CREATED, CREATED);
	}

}
