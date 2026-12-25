package com.githubexplorer.error;

import java.time.Instant;

public class GithubException extends RuntimeException {

	private final ErrorCode code;

	private final transient Instant retryAt;

	public GithubException(ErrorCode code) {
		this(code, null);
	}

	/** @param retryAt when the request may succeed again, or null if unknown */
	public GithubException(ErrorCode code, Instant retryAt) {
		super(code.message());
		this.code = code;
		this.retryAt = retryAt;
	}

	public ErrorCode code() {
		return code;
	}

	public Instant retryAt() {
		return retryAt;
	}

}
