package com.githubexplorer.error;

import java.time.Instant;

import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;

/** Sends every expected failure as an RFC 9457 problem with a machine-readable code. */
@RestControllerAdvice
class ApiExceptionHandler {

	@ExceptionHandler
	ProblemDetail handleGithub(GithubException ex) {
		return problem(ex.code(), ex.retryAt());
	}

	/** The username is the only validated input, so any violation means it is malformed. */
	@ExceptionHandler
	ProblemDetail handleValidation(HandlerMethodValidationException ex) {
		return problem(ErrorCode.INVALID_USERNAME, null);
	}

	private static ProblemDetail problem(ErrorCode code, Instant retryAt) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(code.status(), code.message());
		problem.setProperty("code", code.name());
		if (retryAt != null) {
			problem.setProperty("retryAt", retryAt.toString());
		}
		return problem;
	}

}
