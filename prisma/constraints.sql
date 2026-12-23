-- EBMS raw-SQL constraints that Prisma cannot express.
-- Append this file's content to the generated init migration (see SETUP.md, step 6).
-- NOT yet executed against PostgreSQL: run it and report any error message.

-- 1. A seat can have only ONE active booking item (prevents double booking).
CREATE UNIQUE INDEX "BookingItem_eventSeatId_active_key"
  ON "BookingItem" ("eventSeatId")
  WHERE "active" = true AND "eventSeatId" IS NOT NULL;

-- 2. General Admission can never be oversold.
ALTER TABLE "TicketCategory" ADD CONSTRAINT "TicketCategory_sold_range"
  CHECK ("soldQuantity" >= 0 AND ("capacity" IS NULL OR "soldQuantity" <= "capacity"));
ALTER TABLE "TicketCategory" ADD CONSTRAINT "TicketCategory_price_nonneg"
  CHECK ("priceMinor" >= 0);

-- 3. Money consistency (paidMinor and refundedMinor are gross totals; net = paid - refunded).
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_money_range"
  CHECK ("paidMinor" >= 0 AND "refundedMinor" >= 0
     AND "refundedMinor" <= "paidMinor"
     AND ("paidMinor" - "refundedMinor") <= "totalMinor"
     AND "remainingMinor" >= 0);
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_amount_positive"
  CHECK ("amountMinor" > 0);

-- 4. Quantities and settings sanity.
ALTER TABLE "BookingItem" ADD CONSTRAINT "BookingItem_quantity_positive" CHECK ("quantity" > 0);
ALTER TABLE "HoldItem"    ADD CONSTRAINT "HoldItem_quantity_positive"    CHECK ("quantity" > 0);
ALTER TABLE "Hall"        ADD CONSTRAINT "Hall_capacity_positive"        CHECK ("capacity" > 0);
ALTER TABLE "EventPolicy" ADD CONSTRAINT "EventPolicy_values_valid"
  CHECK ("depositValue" >= 0 AND "maxPerBooking" > 0 AND "holdMinutes" > 0
     AND ("refundPercent" IS NULL OR ("refundPercent" BETWEEN 0 AND 100)));