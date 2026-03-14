CREATE TABLE `gallery_outcomes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`planId` int NOT NULL,
	`submitterName` varchar(128) NOT NULL,
	`successRating` int NOT NULL,
	`outcomeStory` text NOT NULL,
	`reactionEmoji` varchar(8) NOT NULL DEFAULT '🎉',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `gallery_outcomes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `surprise_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`shareId` varchar(32) NOT NULL,
	`friendName` varchar(128) NOT NULL,
	`personalityType` varchar(64) NOT NULL,
	`fakeDestination` varchar(256) NOT NULL,
	`realDestination` varchar(256) NOT NULL,
	`eventType` varchar(64) NOT NULL,
	`coverStory` text NOT NULL,
	`executionPlan` text NOT NULL,
	`revealScript` text NOT NULL,
	`isPublic` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `surprise_plans_id` PRIMARY KEY(`id`),
	CONSTRAINT `surprise_plans_shareId_unique` UNIQUE(`shareId`)
);
