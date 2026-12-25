package com.githubexplorer.profile;

import java.util.Locale;

import jakarta.validation.constraints.Pattern;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
class ProfileController {

	/** Underscores appear in usernames managed by GitHub Enterprise. */
	private static final String USERNAME = "[A-Za-z0-9_-]{1,39}";

	private final ProfileService profiles;

	ProfileController(ProfileService profiles) {
		this.profiles = profiles;
	}

	@GetMapping("/{username}")
	ProfileResponse getProfile(@PathVariable @Pattern(regexp = USERNAME) String username) {
		// GitHub usernames are case-insensitive, so all spellings share one cache entry.
		return profiles.getProfile(username.toLowerCase(Locale.ROOT));
	}

}
