CREATE TABLE `orcamentos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`dono` text NOT NULL,
	`pedido` text NOT NULL,
	`criado` text NOT NULL,
	`dados` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orcamentos_pedido` ON `orcamentos` (`dono`,`pedido`);--> statement-breakpoint
CREATE INDEX `orcamentos_conta` ON `orcamentos` (`dono`,`id`);