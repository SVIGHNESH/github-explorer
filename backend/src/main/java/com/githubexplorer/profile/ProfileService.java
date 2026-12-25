package com.githubexplorer.profile;

import java.util.List;

import com.githubexplorer.github.GithubClient;
import com.githubexplorer.github.GithubRepo;
import com.githubexplorer.github.GithubUser;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
class ProfileService {

	private final GithubClient github;

	ProfileService(GithubClient github) {
		this.github = github;
	}

	/** {@code sync} makes simultaneous requests for one user share a single GitHub lookup. */
	@Cacheable(cacheNames = "profiles", sync = true)
	public ProfileResponse getProfile(String username) {
		GithubUser user = github.getUser(username);
		List<GithubRepo> repos = github.getRepos(user);
		return ProfileResponse.from(user, repos);
	}

}
