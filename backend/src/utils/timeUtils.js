const parseTimeToMinutes = (timeStr) => {
  if (typeof timeStr !== 'string' || !/^\d{2}:\d{2}$/.test(timeStr)) {
    return null;
  }
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }
  return hours * 60 + minutes;
};

const minutesToTime = (mins) => {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
};

const hasTimeOverlap = (reqStart, reqEnd, existStart, existEnd) =>
  reqStart < existEnd && reqEnd > existStart;

// Convert Asia/Kolkata (UTC+05:30) date (YYYY-MM-DD) and time (HH:mm) to UTC Date
const kolkataDateTimeToUTC = (dateStr, timeStr) => {
  return new Date(`${dateStr}T${timeStr}:00+05:30`);
};

const getCurrentKolkataDateStr = () => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
};

module.exports = {
  parseTimeToMinutes,
  minutesToTime,
  hasTimeOverlap,
  kolkataDateTimeToUTC,
  getCurrentKolkataDateStr,
};
