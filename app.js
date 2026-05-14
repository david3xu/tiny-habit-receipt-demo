(function () {
  var streakApi = window.TinyHabitStreak;

  if (!streakApi) {
    throw new Error("TinyHabitStreak is not available");
  }

  var form = document.getElementById("habit-form");
  var habitInput = document.getElementById("habit-name");
  var formMessage = document.getElementById("form-message");
  var receiptCard = document.getElementById("receipt-card");
  var receiptHabit = document.getElementById("receipt-habit");
  var receiptDate = document.getElementById("receipt-date");
  var receiptStreak = document.getElementById("receipt-streak");
  var receiptMessage = document.getElementById("receipt-message");
  var storageKeyLabel = document.getElementById("storage-key-label");

  storageKeyLabel.textContent = streakApi.STORAGE_KEY;

  function formatHumanDate(date) {
    return new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    }).format(date);
  }

  function renderReceipt(habitName, streakState, today) {
    receiptCard.classList.remove("is-empty");
    receiptHabit.textContent = streakState.habitName || habitName;
    receiptDate.textContent = formatHumanDate(today);
    receiptStreak.textContent =
      streakState.streak + (streakState.streak === 1 ? " day" : " days");
    receiptMessage.textContent = streakApi.buildConfirmation(
      streakState.habitName || habitName,
      streakState.streak
    );
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var habitName = streakApi.normalizeHabitName(habitInput.value);
    if (!habitName) {
      formMessage.textContent = "Enter a habit name before generating a receipt.";
      habitInput.focus();
      return;
    }

    try {
      var today = new Date();
      var streakState = streakApi.applyHabitUse(window.localStorage, habitName, today);

      renderReceipt(habitName, streakState, today);
      formMessage.textContent = "Receipt generated and streak saved locally.";
    } catch (error) {
      formMessage.textContent =
        "Receipt generation needs browser local storage, which is unavailable here.";
    }
  });
})();
