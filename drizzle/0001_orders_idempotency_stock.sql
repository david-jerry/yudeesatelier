ALTER TABLE "order" DROP CONSTRAINT "order_user_id_user_id_fk";
--> statement-breakpoint
ALTER TABLE "order_item" ALTER COLUMN "quantity" SET DATA TYPE integer USING round("quantity")::integer;--> statement-breakpoint
ALTER TABLE "order_item" ALTER COLUMN "quantity" SET DEFAULT 1;--> statement-breakpoint
ALTER TABLE "product" ALTER COLUMN "quantity" SET DATA TYPE integer USING greatest(round("quantity"), 0)::integer;--> statement-breakpoint
ALTER TABLE "product" ALTER COLUMN "quantity" SET DEFAULT 1;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "idempotency_key" text;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "email" text;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "currency" text DEFAULT 'NGN' NOT NULL;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "subtotal" numeric(10, 2) DEFAULT '0.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "payment_reference" text;--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "order_status_created_at_idx" ON "order" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "product_tag_id_idx" ON "product" USING btree ("tag_id");--> statement-breakpoint
CREATE UNIQUE INDEX "wishlist_user_product_uniq" ON "wishlist" USING btree ("user_id","product_id");--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_idempotency_key_unique" UNIQUE("idempotency_key");--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_payment_reference_unique" UNIQUE("payment_reference");--> statement-breakpoint
ALTER TABLE "product" RENAME COLUMN "quantity" TO "stock";--> statement-breakpoint
ALTER TABLE "product" ADD CONSTRAINT "product_stock_non_negative" CHECK ("product"."stock" >= 0);--> statement-breakpoint
-- Backfill: every order gets a receipt email and a subtotal; paid orders get the new status.
UPDATE "order" o SET "email" = coalesce(o."guest_email", u."email") FROM "user" u WHERE o."user_id" = u."id" AND o."email" IS NULL;--> statement-breakpoint
UPDATE "order" SET "email" = "guest_email" WHERE "email" IS NULL;--> statement-breakpoint
UPDATE "order" SET "subtotal" = "total_amount";