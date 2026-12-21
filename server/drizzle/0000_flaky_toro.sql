CREATE TABLE `bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`created` integer NOT NULL,
	`client` text NOT NULL,
	`phone` text NOT NULL,
	`choice` text NOT NULL,
	`channel` text NOT NULL,
	`handle` text NOT NULL
);
