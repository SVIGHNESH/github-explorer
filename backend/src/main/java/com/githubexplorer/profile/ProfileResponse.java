package com.githubexplorer.profile;

import java.time.Instant;
import java.util.List;

import com.githubexplorer.github.GithubRepo;
import com.githubexplorer.github.GithubUser;

/** Everything the frontend needs to render one profile. */
record ProfileResponse(User user, List<Repo> repos, List<LanguageCount> languages) {

	static ProfileResponse from(GithubUser user, List<GithubRepo> repos) {
		return new ProfileResponse(User.from(user), repos.stream().map(Repo::from).toList(),
				LanguageCount.countByLanguage(repos));
	}

	record User(String login, String name, String bio, String location, String website, String avatarUrl, String url,
			int followers, int following, int publicRepos, Instant createdAt) {

		static User from(GithubUser user) {
			return new User(user.login(), user.name(), user.bio(), user.location(), user.blog(), user.avatarUrl(),
					user.htmlUrl(), user.followers(), user.following(), user.publicRepos(), user.createdAt());
		}

	}

	record Repo(String name, String description, String language, String url, int stars, int forks, boolean fork,
			boolean archived, Instant createdAt, Instant pushedAt) {

		static Repo from(GithubRepo repo) {
			return new Repo(repo.name(), repo.description(), repo.language(), repo.htmlUrl(), repo.stars(),
					repo.forks(), repo.fork(), repo.archived(), repo.createdAt(), repo.pushedAt());
		}

	}

}
