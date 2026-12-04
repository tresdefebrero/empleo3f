PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_proposals` (
	`id` text PRIMARY KEY,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`payload` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`review_note` text DEFAULT '' NOT NULL,
	`reviewed_at` text,
	`offer_id` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT `fk_proposals_offer_id_jobs_id_fk` FOREIGN KEY (`offer_id`) REFERENCES `jobs`(`id`) ON DELETE SET NULL,
	CONSTRAINT "proposals_kind_check" CHECK("kind" IN ('empleo','habilidad','primer-empleo')),
	CONSTRAINT "proposals_status_check" CHECK("status" IN ('pending','approved','rejected'))
);
--> statement-breakpoint
INSERT INTO `__new_proposals`(`id`, `kind`, `title`, `payload`, `status`, `review_note`, `reviewed_at`, `offer_id`, `created_at`) SELECT `id`, `kind`, `title`, `payload`, `status`, `review_note`, `reviewed_at`, `offer_id`, `created_at` FROM `proposals`;--> statement-breakpoint
DROP TABLE `proposals`;--> statement-breakpoint
ALTER TABLE `__new_proposals` RENAME TO `proposals`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `proposals_queue` ON `proposals` (`status`,"created_at" desc);