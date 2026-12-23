-- Creating a composite index on turf_id and date to optimize the slot fetching and overlap checking queries.
-- Since the application frequently checks availability for a specific turf on a specific date, this index prevents full table scans.
CREATE INDEX idx_booking_turf_date ON bookings (turf_id, date);
