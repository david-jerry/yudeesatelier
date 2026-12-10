ALTER TABLE "order_item" DROP CONSTRAINT "order_item_product_id_product_id_fk";
--> statement-breakpoint
ALTER TABLE "order_item" DROP CONSTRAINT "order_item_size_variant_id_product_size_variant_id_fk";
--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_size_variant_id_product_size_variant_id_fk" FOREIGN KEY ("size_variant_id") REFERENCES "public"."product_size_variant"("id") ON DELETE restrict ON UPDATE no action;