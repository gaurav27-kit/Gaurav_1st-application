const form = document.getElementById("journal-form");
const entryIdInput = document.getElementById("entry-id");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const writingStatus = document.getElementById("writing-status");
const dateTimeInput = document.getElementById("entry-date-time");
const moodInput = document.getElementById("mood");
const favoriteInput = document.getElementById("favorite");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-button");
const dictateContentButton = document.getElementById("dictate-content-button");
const entriesList = document.getElementById("entries-list");
const entryCount = document.getElementById("entry-count");
const totalStat = document.getElementById("total-stat");
const favoriteStat = document.getElementById("favorite-stat");
const visibleStat = document.getElementById("visible-stat");
const moodStat = document.getElementById("mood-stat");
const searchInput = document.getElementById("search-input");
const moodFilter = document.getElementById("mood-filter");
const favoriteFilter = document.getElementById("favorite-filter");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");
const voiceChatButton = document.getElementById("voice-chat-button");
const voiceStatus = document.getElementById("voice-status");
const loadingOverlay = document.getElementById("loading-overlay");

const storageKey = "todaysGoalEntries";
const draftStorageKey = "todaysGoalDraft";
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const moodEmoji = {
  Happy: ":)",
  Calm: ":|",
  Grateful: "<3",
  Focused: ">>",
  Tired: "-_-",
  Sad: ":("
};

let entries = loadEntries();
let writingTimer;

function loadEntries() {
  const savedEntries = localStorage.getItem(storageKey);

  if (savedEntries === null) {
    return [];
  }

  const parsedEntries = JSON.parse(savedEntries);

  return parsedEntries.map(function(entry) {
    return {
      id: entry.id,
      title: entry.title,
      content: entry.content,
      dateTime: entry.dateTime || convertSavedDate(entry.date),
      mood: entry.mood || "Calm",
      favorite: entry.favorite || false
    };
  });
}

function saveEntries() {
  localStorage.setItem(storageKey, JSON.stringify(entries));
}

function loadDraft() {
  const savedDraft = localStorage.getItem(draftStorageKey);

  if (savedDraft === null) {
    return;
  }

  const draft = JSON.parse(savedDraft);
  titleInput.value = draft.title || "";
  contentInput.value = draft.content || "";
}

function saveDraft() {
  const draft = {
    title: titleInput.value,
    content: contentInput.value
  };

  localStorage.setItem(draftStorageKey, JSON.stringify(draft));
}

function getCurrentDateTimeValue() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const localDate = new Date(now.getTime() - offset * 60000);

  return localDate.toISOString().slice(0, 16);
}

function convertSavedDate(dateText) {
  const savedDate = new Date(dateText);

  if (Number.isNaN(savedDate.getTime())) {
    return getCurrentDateTimeValue();
  }

  const offset = savedDate.getTimezoneOffset();
  const localDate = new Date(savedDate.getTime() - offset * 60000);

  return localDate.toISOString().slice(0, 16);
}

function formatDateTime(dateTimeValue) {
  const date = new Date(dateTimeValue);

  if (Number.isNaN(date.getTime())) {
    return dateTimeValue;
  }

  return date.toLocaleString();
}

function createEntry(title, content, dateTime, mood, favorite) {
  return {
    id: Date.now().toString(),
    title: title,
    content: content,
    dateTime: dateTime,
    mood: mood,
    favorite: favorite
  };
}

function clearForm(shouldRemoveDraft) {
  entryIdInput.value = "";
  titleInput.value = "";
  contentInput.value = "";
  dateTimeInput.value = getCurrentDateTimeValue();
  moodInput.value = "Calm";
  favoriteInput.checked = false;
  saveButton.textContent = "Save Entry";
  cancelButton.classList.add("hidden");
  if (shouldRemoveDraft !== false) {
    localStorage.removeItem(draftStorageKey);
  }
  setWritingStatus("Ready to write", false);
}

function speak(text) {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }
}

function addChatMessage(message, sender) {
  const messageElement = document.createElement("div");
  messageElement.className = "chat-message " + sender;
  messageElement.textContent = message;

  chatMessages.appendChild(messageElement);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function submitEntryFromAssistant() {
  const submitEvent = new Event("submit", {
    bubbles: true,
    cancelable: true
  });

  form.dispatchEvent(submitEvent);
}

function handleAssistantInstruction(instruction) {
  const lowerInstruction = instruction.toLowerCase();
  let response = "I can help with title, content, mood, favorite, saving, clearing, searching, and showing entries.";

  if (lowerInstruction.startsWith("title:")) {
    titleInput.value = instruction.slice(6).trim();
    saveDraft();
    response = "Title added.";
  } else if (lowerInstruction.startsWith("content:")) {
    addContentText(instruction.slice(8).trim());
    saveDraft();
    response = "Content added.";
  } else if (lowerInstruction.startsWith("mood:")) {
    response = setMoodFromText(instruction.slice(5).trim());
  } else if (lowerInstruction === "favorite" || lowerInstruction === "mark favorite") {
    favoriteInput.checked = true;
    response = "This entry is marked as favorite.";
  } else if (lowerInstruction === "not favorite" || lowerInstruction === "remove favorite") {
    favoriteInput.checked = false;
    response = "Favorite is turned off for this entry.";
  } else if (lowerInstruction === "save entry" || lowerInstruction === "save") {
    submitEntryFromAssistant();
    response = "Entry saved if the title and content are filled in.";
  } else if (lowerInstruction === "clear form" || lowerInstruction === "clear") {
    clearForm();
    response = "The form is clear now.";
  } else if (lowerInstruction.startsWith("search:")) {
    searchInput.value = instruction.slice(7).trim();
    renderEntries();
    response = "Search updated.";
  } else if (lowerInstruction === "show entries" || lowerInstruction === "show saved entries") {
    document.getElementById("entries-heading").scrollIntoView({ behavior: "smooth" });
    response = "Here are your saved entries.";
  } else if (titleInput.value.trim() === "") {
    titleInput.value = instruction.trim();
    saveDraft();
    response = "I used that as the title. Now add content or say content followed by your journal text.";
  } else {
    addContentText(instruction.trim());
    saveDraft();
    response = "I added that to your journal content.";
  }

  addChatMessage(response, "assistant");
  speak(response);
}

function setMoodFromText(moodText) {
  const moodNames = Object.keys(moodEmoji);
  const matchingMood = moodNames.find(function(moodName) {
    return moodName.toLowerCase() === moodText.toLowerCase();
  });

  if (matchingMood === undefined) {
    return "Please choose Happy, Calm, Grateful, Focused, Tired, or Sad.";
  }

  moodInput.value = matchingMood;
  return "Mood set to " + matchingMood + ".";
}

function addContentText(text) {
  if (text === "") {
    return;
  }

  if (contentInput.value.trim() === "") {
    contentInput.value = text;
  } else {
    contentInput.value = contentInput.value + "\n" + text;
  }
}

function listenForSpeech(callback) {
  if (SpeechRecognition === undefined) {
    voiceStatus.textContent = "Voice recognition is not supported in this browser. Try Chrome or Edge.";
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.addEventListener("start", function() {
    voiceStatus.textContent = "Listening...";
  });

  recognition.addEventListener("result", function(event) {
    const transcript = event.results[0][0].transcript;
    callback(transcript);
  });

  recognition.addEventListener("end", function() {
    voiceStatus.textContent = "Voice works best in Chrome or Edge.";
  });

  recognition.addEventListener("error", function() {
    voiceStatus.textContent = "Voice could not hear clearly. Please try again.";
  });

  recognition.start();
}

function getFilteredEntries() {
  const searchText = searchInput.value.trim().toLowerCase();
  const selectedMood = moodFilter.value;
  const selectedFavoriteFilter = favoriteFilter.value;

  return entries.filter(function(entry) {
    const matchesSearch =
      entry.title.toLowerCase().includes(searchText) ||
      entry.content.toLowerCase().includes(searchText);
    const matchesMood = selectedMood === "all" || entry.mood === selectedMood;
    const matchesFavorite = selectedFavoriteFilter === "all" || entry.favorite === true;

    return matchesSearch && matchesMood && matchesFavorite;
  });
}

function renderEntries() {
  entriesList.innerHTML = "";

  const filteredEntries = getFilteredEntries();
  const totalEntries = entries.length;
  const visibleEntries = filteredEntries.length;
  entryCount.textContent = visibleEntries + " of " + totalEntries + " entries";
  updateDashboardStats(filteredEntries);

  if (totalEntries === 0) {
    entriesList.innerHTML = '<p class="empty-message">No entries yet. Write your first journal entry above.</p>';
    return;
  }

  if (visibleEntries === 0) {
    entriesList.innerHTML = '<p class="empty-message">No entries match your search or filters.</p>';
    return;
  }

  filteredEntries.forEach(function(entry, index) {
    const article = document.createElement("article");
    article.className = "entry-card";
    article.style.animationDelay = Math.min(index * 45, 220) + "ms";

    const topLine = document.createElement("div");
    topLine.className = "entry-top-line";

    const title = document.createElement("h3");
    title.textContent = entry.title;

    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.className = entry.favorite ? "favorite-toggle is-favorite" : "favorite-toggle";
    favoriteButton.textContent = entry.favorite ? "Favorite" : "Mark Favorite";
    favoriteButton.addEventListener("click", function() {
      toggleFavorite(entry.id);
    });

    topLine.appendChild(title);
    topLine.appendChild(favoriteButton);

    const meta = document.createElement("div");
    meta.className = "entry-meta";

    const date = document.createElement("span");
    date.className = "meta-pill entry-date";
    date.textContent = formatDateTime(entry.dateTime);

    const mood = document.createElement("span");
    mood.className = "meta-pill";
    mood.textContent = moodEmoji[entry.mood] + " " + entry.mood;

    meta.appendChild(date);
    meta.appendChild(mood);

    const content = document.createElement("p");
    content.className = "entry-content";
    content.textContent = entry.content;

    const actions = document.createElement("div");
    actions.className = "entry-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "secondary-button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", function() {
      startEditing(entry.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", function() {
      deleteEntry(entry.id);
    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    article.appendChild(topLine);
    article.appendChild(meta);
    article.appendChild(content);
    article.appendChild(actions);

    entriesList.appendChild(article);
  });
}

function updateDashboardStats(filteredEntries) {
  const favoriteEntries = entries.filter(function(entry) {
    return entry.favorite === true;
  });

  totalStat.textContent = entries.length;
  favoriteStat.textContent = favoriteEntries.length;
  visibleStat.textContent = filteredEntries.length;
  moodStat.textContent = getTopMood();
}

function getTopMood() {
  const moodCounts = {};
  let topMood = "None";
  let topCount = 0;

  entries.forEach(function(entry) {
    moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;

    if (moodCounts[entry.mood] > topCount) {
      topMood = entry.mood;
      topCount = moodCounts[entry.mood];
    }
  });

  return topMood;
}

function startEditing(id) {
  const entryToEdit = entries.find(function(entry) {
    return entry.id === id;
  });

  if (entryToEdit === undefined) {
    return;
  }

  entryIdInput.value = entryToEdit.id;
  titleInput.value = entryToEdit.title;
  contentInput.value = entryToEdit.content;
  dateTimeInput.value = entryToEdit.dateTime;
  moodInput.value = entryToEdit.mood;
  favoriteInput.checked = entryToEdit.favorite;
  saveButton.textContent = "Update Entry";
  cancelButton.classList.remove("hidden");
  titleInput.focus();
}

function deleteEntry(id) {
  const shouldDelete = confirm("Delete this journal entry?");

  if (shouldDelete === false) {
    return;
  }

  entries = entries.filter(function(entry) {
    return entry.id !== id;
  });

  saveEntries();
  clearForm();
  renderEntries();
}

function toggleFavorite(id) {
  entries = entries.map(function(entry) {
    if (entry.id === id) {
      return {
        id: entry.id,
        title: entry.title,
        content: entry.content,
        dateTime: entry.dateTime,
        mood: entry.mood,
        favorite: !entry.favorite
      };
    }

    return entry;
  });

  saveEntries();
  renderEntries();
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  const dateTime = dateTimeInput.value;
  const mood = moodInput.value;
  const favorite = favoriteInput.checked;
  const editingId = entryIdInput.value;

  if (title === "" || content === "" || dateTime === "") {
    return;
  }

  if (editingId === "") {
    entries.unshift(createEntry(title, content, dateTime, mood, favorite));
  } else {
    entries = entries.map(function(entry) {
      if (entry.id === editingId) {
        return {
          id: entry.id,
          title: title,
          content: content,
          dateTime: dateTime,
          mood: mood,
          favorite: favorite
        };
      }

      return entry;
    });
  }

  saveEntries();
  localStorage.removeItem(draftStorageKey);
  clearForm();
  renderEntries();
});

cancelButton.addEventListener("click", function() {
  clearForm();
});

dictateContentButton.addEventListener("click", function() {
  listenForSpeech(function(transcript) {
    addContentText(transcript);
    showWritingAnimation();
  });
});

titleInput.addEventListener("input", function() {
  showWritingAnimation();
});

contentInput.addEventListener("input", function() {
  showWritingAnimation();
});

searchInput.addEventListener("input", function() {
  renderEntries();
});

moodFilter.addEventListener("change", function() {
  renderEntries();
});

favoriteFilter.addEventListener("change", function() {
  renderEntries();
});

chatForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const instruction = chatInput.value.trim();

  if (instruction === "") {
    return;
  }

  addChatMessage(instruction, "user");
  handleAssistantInstruction(instruction);
  chatInput.value = "";
});

voiceChatButton.addEventListener("click", function() {
  listenForSpeech(function(transcript) {
    addChatMessage(transcript, "user");
    handleAssistantInstruction(transcript);
  });
});

clearForm(false);
loadDraft();
addChatMessage("Hi, I can help you fill out and save today's goal.", "assistant");
renderEntries();

window.addEventListener("load", function() {
  setTimeout(function() {
    loadingOverlay.classList.add("is-hidden");
  }, 350);
});

function showWritingAnimation() {
  setWritingStatus("Writing draft", true);
  saveDraft();
  clearTimeout(writingTimer);

  writingTimer = setTimeout(function() {
    setWritingStatus("Draft saved", false);
  }, 650);
}

function setWritingStatus(message, isWriting) {
  writingStatus.textContent = message;
  writingStatus.classList.toggle("is-writing", isWriting);
}
