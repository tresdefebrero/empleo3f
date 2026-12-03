CREATE TABLE `application_email_queue` (
	`id` text PRIMARY KEY,
	`application_id` text NOT NULL,
	`recipient` text NOT NULL,
	`available` integer DEFAULT 0 NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`lease` text,
	`sent_at` text,
	CONSTRAINT `fk_application_email_queue_application_id_applications_id_fk` FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`)
);
--> statement-breakpoint
CREATE TABLE `applications` (
	`id` text PRIMARY KEY,
	`job_id` text,
	`job_key` text NOT NULL,
	`job_title` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`answers` text NOT NULL,
	`cv` blob NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`reviewed_at` text,
	`dismissed_at` text,
	CONSTRAINT `fk_applications_job_id_jobs_id_fk` FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON DELETE SET NULL,
	CONSTRAINT `applications_job_key_email_unique` UNIQUE(`job_key`,`email`)
);
--> statement-breakpoint
CREATE TABLE `assistant_answers` (
	`key` text PRIMARY KEY,
	`answer` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `assistant_query_times` (
	`visitor_id` text NOT NULL,
	`asked_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `assistant_visitors` (
	`token_hash` text PRIMARY KEY,
	`used` integer DEFAULT 0 NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `admin_audit` (
	`id` integer PRIMARY KEY,
	`group_id` text NOT NULL,
	`occurred_at` text DEFAULT (strftime('%Y-%m-%d %H:%M:%f','now')) NOT NULL,
	`actor` text NOT NULL,
	`action` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`before_json` text,
	`after_json` text
);
--> statement-breakpoint
CREATE TABLE `api_rate_limits` (
	`key` text NOT NULL,
	`expires` integer NOT NULL,
	`count` integer NOT NULL,
	CONSTRAINT `api_rate_limits_pk` PRIMARY KEY(`key`, `expires`)
);
--> statement-breakpoint
CREATE TABLE `login_failures` (
	`scope` text PRIMARY KEY,
	`count` integer NOT NULL,
	`since` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `local_mail` (
	`id` text PRIMARY KEY,
	`recipient` text,
	`subject` text,
	`body` text
);
--> statement-breakpoint
CREATE TABLE `local_mail_reports` (
	`id` text PRIMARY KEY,
	`html` text NOT NULL,
	`pdf` blob NOT NULL
);
--> statement-breakpoint
CREATE TABLE `app_meta` (
	`key` text PRIMARY KEY,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `job_publications` (
	`id` integer PRIMARY KEY,
	`job_id` text,
	`title` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `jobs` (
	`id` text PRIMARY KEY,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`location` text NOT NULL,
	`source` text NOT NULL,
	`status` text NOT NULL,
	`publication` text DEFAULT 'published' NOT NULL,
	`fields` text NOT NULL,
	`source_url` text,
	`fields_complete` integer DEFAULT 1 NOT NULL,
	`revision` integer DEFAULT 1 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "jobs_status_check" CHECK("status" IN ('open','closed','unverified')),
	CONSTRAINT "jobs_publication_check" CHECK("publication" IN ('published','draft','archived'))
);
--> statement-breakpoint
CREATE TABLE `proposal_confirmation_mail` (
	`digest` text PRIMARY KEY,
	`proposal_id` text NOT NULL,
	`issued` integer NOT NULL,
	`expires` integer NOT NULL,
	`secret` text,
	`consumed_at` integer,
	`available` integer DEFAULT 0 NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`lease` text,
	CONSTRAINT `fk_proposal_confirmation_mail_proposal_id_proposal_submission_queue_id_fk` FOREIGN KEY (`proposal_id`) REFERENCES `proposal_submission_queue`(`id`)
);
--> statement-breakpoint
CREATE TABLE `proposal_submission_queue` (
	`id` text PRIMARY KEY,
	`payload` text,
	`recipient_hash` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `proposals` (
	`id` text PRIMARY KEY,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`payload` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`review_note` text DEFAULT '' NOT NULL,
	`reviewed_at` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "proposals_kind_check" CHECK("kind" IN ('empleo','habilidad')),
	CONSTRAINT "proposals_status_check" CHECK("status" IN ('pending','approved','rejected'))
);
--> statement-breakpoint
CREATE TABLE `mail_outbox` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`subscriber` integer,
	`kind` text NOT NULL,
	`event` integer NOT NULL,
	`secret` text,
	`available` integer DEFAULT 0 NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`lease` text,
	`sent` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `fk_mail_outbox_subscriber_subscribers_id_fk` FOREIGN KEY (`subscriber`) REFERENCES `subscribers`(`id`) ON DELETE CASCADE,
	CONSTRAINT `mail_outbox_subscriber_kind_event_unique` UNIQUE(`subscriber`,`kind`,`event`)
);
--> statement-breakpoint
CREATE TABLE `newsletter_schedule` (
	`id` integer PRIMARY KEY,
	`frequency` text NOT NULL,
	`last_slot` integer NOT NULL,
	CONSTRAINT "newsletter_schedule_id_check" CHECK("id"=1),
	CONSTRAINT "newsletter_schedule_frequency_check" CHECK("frequency" IN ('daily','weekly'))
);
--> statement-breakpoint
CREATE TABLE `subscriber_preferences` (
	`subscriber` integer PRIMARY KEY,
	`active` text DEFAULT '[]' NOT NULL,
	`pending` text DEFAULT '[]' NOT NULL,
	CONSTRAINT `fk_subscriber_preferences_subscriber_subscribers_id_fk` FOREIGN KEY (`subscriber`) REFERENCES `subscribers`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `subscribers` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`email` text NOT NULL UNIQUE,
	`verified` integer DEFAULT 0 NOT NULL,
	`confirmation` text,
	`requested_at` integer NOT NULL,
	`unsubscribe` text NOT NULL,
	`after_publication` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `auth_accounts` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`password` text,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` integer,
	`refresh_token_expires_at` integer,
	`scope` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_auth_accounts_user_id_auth_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `auth_users`(`id`) ON DELETE CASCADE,
	CONSTRAINT `auth_accounts_provider_id_account_id_unique` UNIQUE(`provider_id`,`account_id`)
);
--> statement-breakpoint
CREATE TABLE `auth_cv_receipts` (
	`session_id` text NOT NULL,
	`application_id` text NOT NULL,
	CONSTRAINT `auth_cv_receipts_pk` PRIMARY KEY(`session_id`, `application_id`),
	CONSTRAINT `fk_auth_cv_receipts_session_id_auth_sessions_id_fk` FOREIGN KEY (`session_id`) REFERENCES `auth_sessions`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_auth_cv_receipts_application_id_applications_id_fk` FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `auth_sessions` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`token` text NOT NULL UNIQUE,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`impersonated_by` text,
	`client_location` text,
	`last_seen` integer,
	CONSTRAINT `fk_auth_sessions_user_id_auth_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `auth_users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `auth_users` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`email` text NOT NULL UNIQUE,
	`email_verified` integer DEFAULT false NOT NULL,
	`image` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`username` text UNIQUE,
	`display_username` text,
	`role` text DEFAULT 'user' NOT NULL,
	`banned` integer DEFAULT false NOT NULL,
	`ban_reason` text,
	`ban_expires` integer
);
--> statement-breakpoint
CREATE TABLE `auth_verifications` (
	`id` text PRIMARY KEY,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `mcp_admin_grants` (
	`token_id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	CONSTRAINT `fk_mcp_admin_grants_token_id_mcp_tokens_id_fk` FOREIGN KEY (`token_id`) REFERENCES `mcp_tokens`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `mcp_cv_receipts` (
	`token_id` text NOT NULL,
	`application_id` text NOT NULL,
	CONSTRAINT `mcp_cv_receipts_pk` PRIMARY KEY(`token_id`, `application_id`),
	CONSTRAINT `fk_mcp_cv_receipts_token_id_mcp_admin_grants_token_id_fk` FOREIGN KEY (`token_id`) REFERENCES `mcp_admin_grants`(`token_id`) ON DELETE CASCADE,
	CONSTRAINT `fk_mcp_cv_receipts_application_id_applications_id_fk` FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `mcp_tokens` (
	`id` text PRIMARY KEY,
	`username` text NOT NULL,
	`label` text NOT NULL,
	`digest` text NOT NULL UNIQUE,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`last_used_at` integer,
	`revoked_at` integer
);
--> statement-breakpoint
CREATE INDEX `application_email_pending` ON `application_email_queue` (`available`) WHERE "application_email_queue"."sent_at" IS NULL;--> statement-breakpoint
CREATE INDEX `applications_new` ON `applications` ("created_at" desc) WHERE "applications"."reviewed_at" IS NULL;--> statement-breakpoint
CREATE INDEX `applications_by_job` ON `applications` (`job_id`,"created_at" desc);--> statement-breakpoint
CREATE INDEX `assistant_query_window` ON `assistant_query_times` (`visitor_id`,`asked_at`);--> statement-breakpoint
CREATE INDEX `assistant_query_expiry` ON `assistant_query_times` (`asked_at`);--> statement-breakpoint
CREATE INDEX `assistant_visitor_expiry` ON `assistant_visitors` (`expires`);--> statement-breakpoint
CREATE INDEX `audit_by_event` ON `admin_audit` ("occurred_at" desc,"id" desc);--> statement-breakpoint
CREATE INDEX `audit_by_group` ON `admin_audit` (`group_id`,`id`);--> statement-breakpoint
CREATE INDEX `audit_by_entity` ON `admin_audit` (`entity_type`,`entity_id`,`id`);--> statement-breakpoint
CREATE INDEX `api_rate_limit_expiry` ON `api_rate_limits` (`expires`);--> statement-breakpoint
CREATE INDEX `job_publications_latest` ON `job_publications` (`job_id`,"id" desc);--> statement-breakpoint
CREATE INDEX `digest_publication_cutoff` ON `job_publications` (`created_at`,`id`);--> statement-breakpoint
CREATE INDEX `jobs_publication` ON `jobs` (`publication`,"created_at" desc);--> statement-breakpoint
CREATE INDEX `proposal_mail_expiry` ON `proposal_confirmation_mail` (`proposal_id`,`expires`);--> statement-breakpoint
CREATE INDEX `proposal_mail_ready` ON `proposal_confirmation_mail` (`available`) WHERE "proposal_confirmation_mail"."secret" IS NOT NULL;--> statement-breakpoint
CREATE INDEX `proposal_recipient` ON `proposal_submission_queue` (`recipient_hash`);--> statement-breakpoint
CREATE INDEX `proposals_queue` ON `proposals` (`status`,"created_at" desc);--> statement-breakpoint
CREATE INDEX `auth_accounts_user` ON `auth_accounts` (`user_id`);--> statement-breakpoint
CREATE INDEX `auth_sessions_user` ON `auth_sessions` (`user_id`,`expires_at`);--> statement-breakpoint
CREATE INDEX `auth_verifications_identifier` ON `auth_verifications` (`identifier`);--> statement-breakpoint
CREATE INDEX `mcp_tokens_owner` ON `mcp_tokens` (`username`,`created_at`);--> statement-breakpoint
CREATE VIEW `admin_changes` AS SELECT * FROM "admin_audit" WHERE "admin_audit"."before_json" IS NOT "admin_audit"."after_json";