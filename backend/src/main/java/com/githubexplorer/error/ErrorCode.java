package com.githubexplorer.error;

import org.springframework.http.HttpStatus;

/** Stable codes the frontend switches on, with the status and message sent alongside. */
public enum ErrorCode {

	INVALID_USERNAME(HttpStatus.BAD_REQUEST, "GitHub usernames use letters, numbers and hyphens, up to 39 characters."),
	USER_NOT_FOUND(HttpStatus.NOT_FOUND, "No GitHub user has this username."),
	RATE_LIMITED(HttpStatus.TOO_MANY_REQUESTS, "GitHub's request limit has been reached."),
	GITHUB_UNAVAILABLE(HttpStatus.BAD_GATEWAY, "GitHub could not be reached.");

	private final HttpStatus status;

	private final String message;

	ErrorCode(HttpStatus status, String message) {
		this.status = status;
		this.message = message;
	}

	public HttpStatus status() {
		return status;
	}

	public String message() {
		return message;
	}

}
