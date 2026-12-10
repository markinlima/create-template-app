import type { Locale } from "@shared/lang";

const en = {
	error_invalid_data: "Invalid data.",
	error_not_found: "Not found.",
	error_internal: "Something went wrong. Please try again later.",
	error_session_not_created: "Could not create the session.",
	INVALID_EMAIL_OR_PASSWORD: "Invalid e-mail, username or password.",
	INVALID_USERNAME_OR_PASSWORD: "Invalid username or password.",
	USER_ALREADY_EXISTS: "An account with this e-mail already exists.",
	USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this e-mail already exists.",
	USERNAME_IS_ALREADY_TAKEN: "This username is already taken.",
	INVALID_OTP: "Invalid code.",
	OTP_EXPIRED: "This code has expired. Ask for a new one.",
	TOO_MANY_ATTEMPTS: "Too many attempts. Ask for a new code.",
	email_otp_subject: "Your verification code",
	email_otp_body: "Your verification code is {otp}. It expires in a few minutes.",
	email_deletion_requested_subject: "Your account will be deleted",
	email_deletion_requested_body:
		"Your account will be deleted in {days} days. If you changed your mind, sign in again before then and the deletion is cancelled.",
	email_deletion_cancelled_subject: "The deletion of your account was cancelled",
	email_deletion_cancelled_body:
		"You signed in to your account and the scheduled deletion was cancelled. If it was not you, change your password now.",
} as const;

/** The texts the API sends to the user: errors and e-mails. Every locale has the same keys (a type error otherwise). FIXME: Placeholder texts, replace them with the project's own. */
export const messages: Record<Locale, Record<MessageKey, string>> = {
	en,
	"pt-BR": {
		error_invalid_data: "Dados inválidos.",
		error_not_found: "Não encontrado.",
		error_internal: "Ocorreu um erro interno. Tente novamente mais tarde.",
		error_session_not_created: "Não foi possível criar a sessão.",
		INVALID_EMAIL_OR_PASSWORD: "E-mail, nome de usuário ou senha inválidos.",
		INVALID_USERNAME_OR_PASSWORD: "Nome de usuário ou senha inválidos.",
		USER_ALREADY_EXISTS: "Já existe uma conta com este e-mail.",
		USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Já existe uma conta com este e-mail.",
		USERNAME_IS_ALREADY_TAKEN: "Este nome de usuário já está em uso.",
		INVALID_OTP: "Código inválido.",
		OTP_EXPIRED: "Este código expirou. Peça um novo.",
		TOO_MANY_ATTEMPTS: "Muitas tentativas. Peça um novo código.",
		email_otp_subject: "Seu código de verificação",
		email_otp_body: "Seu código de verificação é {otp}. Ele expira em alguns minutos.",
		email_deletion_requested_subject: "Sua conta será excluída",
		email_deletion_requested_body:
			"Sua conta será excluída em {days} dias. Se você mudou de ideia, entre de novo antes disso e a exclusão será cancelada.",
		email_deletion_cancelled_subject: "A exclusão da sua conta foi cancelada",
		email_deletion_cancelled_body:
			"Você entrou na sua conta e a exclusão que estava agendada foi cancelada. Se não foi você, troque a sua senha agora.",
	},
};

export type MessageKey = keyof typeof en;
