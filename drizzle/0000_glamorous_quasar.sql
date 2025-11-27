CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY NOT NULL,
	"restaurant_id" integer NOT NULL,
	"guests" integer NOT NULL,
	"date" timestamp NOT NULL,
	"status" varchar(32) DEFAULT 'CREATED' NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_bookings_restaurant_id" ON "bookings" USING btree ("restaurant_id");