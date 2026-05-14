(function (root, factory) {
  var api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }

  root.TinyHabitStreak = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var STORAGE_KEY = "tinyHabitReceiptStore";

  function normalizeHabitName(name) {
    return String(name || "").trim().replace(/\s+/g, " ");
  }

  function habitId(name) {
    return normalizeHabitName(name).toLowerCase();
  }

  function isDayKey(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
  }

  function toLocalDay(input) {
    if (input instanceof Date) {
      if (Number.isNaN(input.getTime())) {
        return new Date(Number.NaN);
      }

      return new Date(input.getFullYear(), input.getMonth(), input.getDate());
    }

    if (isDayKey(input)) {
      var parts = String(input).split("-");
      return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    }

    var parsed = new Date(input);
    if (Number.isNaN(parsed.getTime())) {
      return new Date(Number.NaN);
    }

    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  }

  function isValidDate(value) {
    return value instanceof Date && !Number.isNaN(value.getTime());
  }

  function formatDayKey(input) {
    var day = toLocalDay(input);

    if (!isValidDate(day)) {
      throw new Error("Invalid date input for day key");
    }

    var year = String(day.getFullYear());
    var month = String(day.getMonth() + 1).padStart(2, "0");
    var date = String(day.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + date;
  }

  function diffCalendarDays(previousInput, currentInput) {
    var previous = toLocalDay(previousInput);
    var current = toLocalDay(currentInput);

    if (!isValidDate(previous) || !isValidDate(current)) {
      return Number.NaN;
    }

    var millisPerDay = 24 * 60 * 60 * 1000;
    return Math.round((current.getTime() - previous.getTime()) / millisPerDay);
  }

  function sanitizeStreak(value) {
    var streak = Number(value);
    return Number.isFinite(streak) && streak >= 1 ? Math.floor(streak) : 1;
  }

  function nextStreakState(previousState, todayInput) {
    var today = toLocalDay(todayInput || new Date());

    if (!isValidDate(today)) {
      throw new Error("Cannot calculate streak without a valid date");
    }

    var todayKey = formatDayKey(today);

    if (!previousState || !previousState.lastUseDate) {
      return {
        streak: 1,
        lastUseDate: todayKey
      };
    }

    var gap = diffCalendarDays(previousState.lastUseDate, today);
    var currentStreak = sanitizeStreak(previousState.streak);

    if (!Number.isFinite(gap) || gap > 1) {
      return {
        streak: 1,
        lastUseDate: todayKey
      };
    }

    if (gap === 1) {
      return {
        streak: currentStreak + 1,
        lastUseDate: todayKey
      };
    }

    return {
      streak: currentStreak,
      lastUseDate: todayKey
    };
  }

  function readStore(storage) {
    if (!storage || typeof storage.getItem !== "function") {
      return { habits: {} };
    }

    try {
      var rawValue = storage.getItem(STORAGE_KEY);
      if (!rawValue) {
        return { habits: {} };
      }

      var parsed = JSON.parse(rawValue);
      if (
        !parsed ||
        typeof parsed !== "object" ||
        !parsed.habits ||
        typeof parsed.habits !== "object" ||
        Array.isArray(parsed.habits)
      ) {
        return { habits: {} };
      }

      return parsed;
    } catch (error) {
      return { habits: {} };
    }
  }

  function writeStore(storage, store) {
    if (!storage || typeof storage.setItem !== "function") {
      throw new Error("Storage is required to persist streak state");
    }

    storage.setItem(STORAGE_KEY, JSON.stringify(store));
    return store;
  }

  function getHabitState(storage, habitName) {
    var normalizedName = normalizeHabitName(habitName);
    if (!normalizedName) {
      return null;
    }

    var store = readStore(storage);
    return store.habits[habitId(normalizedName)] || null;
  }

  function applyHabitUse(storage, habitName, todayInput) {
    var normalizedName = normalizeHabitName(habitName);
    if (!normalizedName) {
      throw new Error("Habit name is required");
    }

    var store = readStore(storage);
    var id = habitId(normalizedName);
    var previousState = store.habits[id];
    var nextState = nextStreakState(previousState, todayInput);

    store.habits[id] = {
      habitName: normalizedName,
      streak: nextState.streak,
      lastUseDate: nextState.lastUseDate
    };

    writeStore(storage, store);
    return store.habits[id];
  }

  function buildConfirmation(habitName, streak) {
    var normalizedName = normalizeHabitName(habitName);
    var safeStreak = sanitizeStreak(streak);

    if (safeStreak === 1) {
      return normalizedName + " is logged. One clean step still counts.";
    }

    if (safeStreak < 5) {
      return normalizedName + " is sticking. Keep the chain warm.";
    }

    return normalizedName + " is now a real rhythm. Stay with it.";
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    normalizeHabitName: normalizeHabitName,
    formatDayKey: formatDayKey,
    nextStreakState: nextStreakState,
    readStore: readStore,
    writeStore: writeStore,
    getHabitState: getHabitState,
    applyHabitUse: applyHabitUse,
    buildConfirmation: buildConfirmation
  };
});
