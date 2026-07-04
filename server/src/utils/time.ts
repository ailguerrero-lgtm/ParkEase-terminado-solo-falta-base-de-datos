export function now() {
  return new Date();
}

export function toTimeString(date: Date) {
  return date.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function toDateString(date: Date) {
  return date.toISOString().split("T")[0];
}

export function calculateDuration(entryAt: string, exitAt: string) {
  const diffMinutes = Math.max(
    1,
    Math.round((new Date(exitAt).getTime() - new Date(entryAt).getTime()) / 60000),
  );
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  return {
    minutes: diffMinutes,
    label: `${hours}h ${minutes}m`,
  };
}

export function calculateAmount(durationMinutes: number, hourlyRate: number) {
  return Math.ceil(durationMinutes / 60) * hourlyRate;
}
