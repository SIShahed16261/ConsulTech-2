-- Migration Script: Convert to Date-Based Scheduling
-- WARNING: This will modify the availability and bookings tables

-- Step 1: Backup existing data (optional, for safety)
-- CREATE TABLE availability_backup AS SELECT * FROM availability;
-- CREATE TABLE bookings_backup AS SELECT * FROM bookings;

-- Step 2: Modify availability table
-- Drop the old day_of_week column and add slot_date
ALTER TABLE availability DROP COLUMN IF EXISTS day_of_week;
ALTER TABLE availability ADD COLUMN IF NOT EXISTS slot_date DATE NOT NULL DEFAULT CURRENT_DATE;

-- Add expires_at for automatic cleanup
ALTER TABLE availability ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP;

-- Add is_recurring for future recurring slots feature
ALTER TABLE availability ADD COLUMN IF NOT EXISTS is_recurring BOOLEAN DEFAULT FALSE;

-- Step 3: Modify bookings table
-- Rename date column to booking_date and change type to DATE
ALTER TABLE bookings DROP COLUMN IF EXISTS date;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS booking_date DATE NOT NULL DEFAULT CURRENT_DATE;

-- Step 4: Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_availability_slot_date ON availability(slot_date);
CREATE INDEX IF NOT EXISTS idx_availability_expert_date ON availability(expert_id, slot_date);
CREATE INDEX IF NOT EXISTS idx_bookings_booking_date ON bookings(booking_date);

-- Step 5: Clean up - remove any past slots (optional)
-- DELETE FROM availability WHERE slot_date < CURRENT_DATE;

-- Verification queries:
-- SELECT * FROM availability LIMIT 5;
-- SELECT * FROM bookings LIMIT 5;
