import { useMemo, useRef, useState } from "react";
import type { CheckResult, Room } from "./types";
import { SAMPLE_ROOMS } from "./data/rooms";
import { evaluateContractRequest } from "./lib/checkAvailability";
import { type AvailabilityReason } from "./booking";
import {
  explainAvailability,
  mockAdapter,
  type ExplainAdapter,
  type ExplainResult,
} from "./explain";
import { fmtTime, parseTime } from "./lib/time";
import { parseWholeMinutes } from "./lib/validation";
import { RoomSelector } from "./components/RoomSelector";
import { BookingForm } from "./components/BookingForm";
import { RoomTimeline } from "./components/RoomTimeline";
import { DecisionPanel } from "./components/DecisionPanel";

interface CheckedContext {
  roomLabel: string;
  start: string;
  end: string;
  isAvailable: boolean;
  reasonCode: AvailabilityReason;
}

function App() {
  const [selectedId, setSelectedId] = useState(SAMPLE_ROOMS[0].id);
  const [currentTime, setCurrentTime] = useState("09:00");
  const [startTime, setStartTime] = useState("11:30");
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [roomBlocked, setRoomBlocked] = useState(SAMPLE_ROOMS[0].blocked);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checkedContext, setCheckedContext] = useState<CheckedContext | null>(null);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState<ExplainResult | null>(null);
  const explainSeqRef = useRef(0);

  const room: Room =
    SAMPLE_ROOMS.find((r) => r.id === selectedId) ?? SAMPLE_ROOMS[0];

  const candidate = useMemo(() => {
    const s = parseTime(startTime);
    const d = parseWholeMinutes(durationMinutes);
    if (Number.isNaN(s) || Number.isNaN(d) || d <= 0) return null;
    return { start: s, end: s + d };
  }, [startTime, durationMinutes]);

  const clearResult = () => {
    explainSeqRef.current += 1;
    setResult(null);
    setSubmitted(false);
    setCheckedContext(null);
    setExplanation(null);
    setExplaining(false);
  };

  const handleSubmit = () => {
    explainSeqRef.current += 1;
    const contractRes = evaluateContractRequest(room, {
      start: startTime,
      durationMinutes,
      now: currentTime,
      roomBlocked,
    });
    const s = parseTime(startTime);
    const d = parseWholeMinutes(durationMinutes);
    const computedEnd =
      !Number.isNaN(s) && !Number.isNaN(d) && d > 0 ? fmtTime(s + d) : startTime;

    setResult({
      decision: contractRes.decision,
      reason: contractRes.message,
      isAvailable: contractRes.isAvailable,
      reasonCode: contractRes.reasonCode,
      conflict: contractRes.conflict,
    });
    setCheckedContext({
      roomLabel: room.name,
      start: startTime,
      end: computedEnd,
      isAvailable: contractRes.isAvailable,
      reasonCode: contractRes.reasonCode,
    });
    setExplanation(null);
    setExplaining(false);
    setSubmitted(true);
  };

  const handleExplain = async () => {
    if (!checkedContext || explaining) return;
    const requestId = ++explainSeqRef.current;
    setExplaining(true);

    const adapter: ExplainAdapter = simulateFailure
      ? async () => {
          throw new Error("Simulated explanation API failure");
        }
      : mockAdapter;

    try {
      const nextExplanation = await explainAvailability(checkedContext, adapter);
      if (explainSeqRef.current === requestId) {
        setExplanation(nextExplanation);
      }
    } catch {
      if (explainSeqRef.current === requestId) {
        setExplanation(null);
      }
    } finally {
      if (explainSeqRef.current === requestId) {
        setExplaining(false);
      }
    }
  };

  const handleReset = () => {
    setCurrentTime("09:00");
    setStartTime("11:30");
    setDurationMinutes("60");
    setRoomBlocked(room.blocked);
    clearResult();
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <span className="brand-dot" />
          </div>
          <div>
            <h1>Smart Campus</h1>
            <p className="brand-sub">Room Availability Checker</p>
          </div>
        </div>
        <p className="tagline">
          Check whether a time slot is available on a campus room. Read-only —
          no booking is created.
        </p>
      </header>

      <main className="layout">
        <section className="panel left-panel" aria-label="Rooms">
          <h2 className="panel-title">Select a room</h2>
          <RoomSelector
            rooms={SAMPLE_ROOMS}
            selectedId={selectedId}
            onSelect={(id) => {
              setSelectedId(id);
              const nextRoom =
                SAMPLE_ROOMS.find((r) => r.id === id) ?? SAMPLE_ROOMS[0];
              setRoomBlocked(nextRoom.blocked);
              clearResult();
            }}
          />
        </section>

        <section className="panel right-panel" aria-label="Availability check">
          <div className="room-summary">
            <div>
              <h2 className="room-summary-name">{room.name}</h2>
              <p className="room-summary-meta">
                {room.building} · Floor {room.floor} · Cap {room.capacity} · {room.type}
              </p>
            </div>
            {roomBlocked && <span className="blocked-tag">Blocked</span>}
          </div>

          <BookingForm
            currentTime={currentTime}
            startTime={startTime}
            durationMinutes={durationMinutes}
            roomBlocked={roomBlocked}
            onCurrentTime={(v) => {
              setCurrentTime(v);
              clearResult();
            }}
            onStartTime={(v) => {
              setStartTime(v);
              clearResult();
            }}
            onDurationMinutes={(v) => {
              setDurationMinutes(v);
              clearResult();
            }}
            onRoomBlocked={(v) => {
              setRoomBlocked(v);
              clearResult();
            }}
            onSubmit={handleSubmit}
            onReset={handleReset}
          />

          <div className="timeline-section">
            <h3 className="section-title">Today's schedule</h3>
            <RoomTimeline
              bookings={room.bookings}
              candidate={candidate}
              blocked={roomBlocked}
            />
          </div>

          <DecisionPanel
            result={result}
            submitted={submitted}
            canExplain={Boolean(checkedContext)}
            explaining={explaining}
            simulateFailure={simulateFailure}
            explanation={explanation}
            onSimulateFailureChange={setSimulateFailure}
            onExplain={handleExplain}
          />

          {room.bookings.length > 0 && (
            <ul className="booking-list">
              {room.bookings.map((b, i) => (
                <li key={i}>
                  <span className="booking-list-time">
                    {fmtTime(b.start)}–{fmtTime(b.end)}
                  </span>
                  {b.label && <span className="booking-list-label">{b.label}</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="app-footer">
        Fictional sample data · Read-only availability check
      </footer>
    </div>
  );
}

export default App;
