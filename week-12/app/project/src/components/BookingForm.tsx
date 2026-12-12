interface BookingFormProps {
  currentTime: string;
  startTime: string;
  durationMinutes: string;
  roomBlocked: boolean;
  onCurrentTime: (v: string) => void;
  onStartTime: (v: string) => void;
  onDurationMinutes: (v: string) => void;
  onRoomBlocked: (v: boolean) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export function BookingForm({
  currentTime,
  startTime,
  durationMinutes,
  roomBlocked,
  onCurrentTime,
  onStartTime,
  onDurationMinutes,
  onRoomBlocked,
  onSubmit,
  onReset,
}: BookingFormProps) {
  return (
    <form
      className="booking-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div className="form-row">
        <label className="field">
          <span className="field-label">Current time (now)</span>
          <input
            type="time"
            value={currentTime}
            onChange={(e) => onCurrentTime(e.target.value)}
            aria-label="Current time"
            required
          />
        </label>
        <label className="field">
          <span className="field-label">Start</span>
          <input
            type="time"
            value={startTime}
            onChange={(e) => onStartTime(e.target.value)}
            aria-label="Start"
            required
          />
        </label>
        <label className="field">
          <span className="field-label">Duration (minutes)</span>
          <input
            type="text"
            inputMode="numeric"
            value={durationMinutes}
            onChange={(e) => onDurationMinutes(e.target.value)}
            aria-label="Duration in minutes"
            placeholder="e.g. 60"
          />
        </label>
      </div>

      <div className="form-toggle-row">
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={roomBlocked}
            onChange={(e) => onRoomBlocked(e.target.checked)}
          />
          <span>Room blocked ({roomBlocked ? "yes" : "no"})</span>
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          Check availability
        </button>
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          Reset
        </button>
      </div>
      <p className="form-hint">
        Duration: 1 to 120 whole minutes, ending by 24:00. Touching endpoints
        are allowed.
      </p>
    </form>
  );
}
