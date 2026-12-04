CREATE TABLE `auth_code_deliveries` (
	`email` text PRIMARY KEY,
	`available` integer NOT NULL,
	`expires` integer NOT NULL,
	`lease` text
);
