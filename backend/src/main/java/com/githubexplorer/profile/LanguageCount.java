package com.githubexplorer.profile;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

import com.githubexplorer.github.GithubRepo;

/** How many of a user's own repositories have this as their primary language. */
record LanguageCount(String name, long repos) {

	private static final Comparator<LanguageCount> MOST_USED_FIRST = Comparator.comparingLong(LanguageCount::repos)
		.reversed()
		.thenComparing(LanguageCount::name);

	/** Forks are left out because their language says little about the person. */
	static List<LanguageCount> countByLanguage(List<GithubRepo> repos) {
		return repos.stream()
			.filter((repo) -> !repo.fork() && repo.language() != null)
			.collect(Collectors.groupingBy(GithubRepo::language, Collectors.counting()))
			.entrySet()
			.stream()
			.map((entry) -> new LanguageCount(entry.getKey(), entry.getValue()))
			.sorted(MOST_USED_FIRST)
			.toList();
	}

}
