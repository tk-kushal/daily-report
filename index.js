import { calanderSwipe, updateButtons } from "./buttonClick.js";
import { auth, signIn, signOut, db } from "./firebase.js";
import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  deleteDoc,
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";
const JOURNAL = "/",
  CALENDAR = "/calendar",
  PROFILE = "/profile",
  NOTES = "/notes";
const NEWQUESTIONID = "newQuestionID";
const questionsContainer =
  document.getElementsByClassName("questionsContainer")[0];
const reportBtn = document.getElementsByClassName("reportBtn")[0];
const calanderBtn = document.getElementsByClassName("calanderBtn")[0];
const userBtn = document.getElementsByClassName("userBtn")[0];
const title = document.getElementsByClassName("text")[0];
const navbarContainer = document.getElementsByClassName("navbar")[0];
const reportSection = document.getElementsByClassName("report")[0];
const calanderSection = document.getElementsByClassName("calander")[0];
const profileSection = document.getElementsByClassName("profile")[0];
const loginBtn = document.getElementsByClassName("loginBtn")[0];
const profilePicture = document.getElementById("profilePicture");
const profileIcon = document.getElementById("profileIcon");
const yearControlls = document.getElementsByClassName("yearControlls")[0];
const monthControlls = document.getElementsByClassName("monthControlls")[0];
const prevMonthButton = document.getElementsByClassName("previousMonthBtn")[0];
const nextMonthButton = document.getElementsByClassName("nextMonthBtn")[0];
const resetCalanderButton = document.getElementsByClassName("resetBtn")[0];
const reportDate = document.getElementsByClassName("date-day")[0];
const reportMonth = document.getElementsByClassName("month")[0];
const reportYear = document.getElementsByClassName("year")[0];
const reportEditBtn = document.getElementsByClassName("edit")[0];
const reportAddQuestionBtn = document.getElementsByClassName("add")[0];
const addQuestionPopup = document.getElementsByClassName("popup")[0];
const reportEditCancleBtn = document.getElementsByClassName("cancle")[0];
const reportEditDoneBtn = document.getElementsByClassName("done")[0];
const reportEditControlls = document.getElementsByClassName(
  "report-edit-controlls"
)[0];
const backdrop = document.getElementsByClassName("backdrop")[0];
const warningContainer =
  document.getElementsByClassName("warning-container")[0];
const warningCancle = document.getElementsByClassName("warning-cancle")[0];
const warningDone = document.getElementsByClassName("warning-done")[0];
const loadingElement = document.getElementsByClassName("loading")[0];
const navbar = document.getElementsByClassName("right")[0];
const daysContainer = document.getElementsByClassName("days")[0];
const themeBtn = document.getElementsByClassName("sunMoonContainer")[0];
const sunMoon = document.getElementsByClassName("sunMoon")[0];
const sunRays = document.getElementsByClassName("sunRays")[0];
const moonSparkles = document.getElementsByClassName("moonSparkles")[0];
// Notes DOM elements
const notesBtn = document.getElementsByClassName("notesBtn")[0];
const notesPageSection = document.getElementsByClassName("notesPage")[0];
const addNoteBtn = document.getElementsByClassName("addNoteBtn")[0];
const noteInputContainer = document.getElementsByClassName("noteInputContainer")[0];
const noteInput = document.getElementsByClassName("noteInput")[0];
const noteInputConfirm = document.getElementsByClassName("noteInputConfirm")[0];
const notesList = document.getElementsByClassName("notesList")[0];
const notesPageList = document.getElementsByClassName("notesPageList")[0];
const notesFilterBtns = document.getElementsByClassName("notesFilterBtn");
const themes = {
  Dark: {
    background: "#222222",
    backgroundTransparent: "#22222280",
    secondaryBackground: "#454545c6",
    secondaryBackgroundTransparent: "#45454572",
    lightBorder: "#faf0e61e",
    primary: "#ff6000",
    primaryTransparent: "#ff6200b8",
    secondary: "#ffa559",
    secondaryTransparent: "#ffa55972",
    textColor: "#fceedd",
    secondaryText: "#ffe6c742",
    textInvert: "var(--textColor)",
    selectedColor: "rgb(182, 182, 182)",
    rippleColor: "rgba(255, 255, 255, 0.345)",
    bgOpacity: "0.9",
  },
  // Define other themes here
  Light: {
    background: "#ffffff", // You can change this value to the background color you prefer
    backgroundTransparent: "#ffffff80", // You can change this value
    secondaryBackground: "#d9d9d9c6", // You can change this value
    secondaryBackgroundTransparent: "#dadada72", // You can change this value
    lightBorder: "#3232324a", // You can change this value
    primary: "#ff6000", // The new primary color
    primaryTransparent: "#ff6200b8", // You can change this value
    secondary: "#ffa559", // You can change this value
    secondaryTransparent: "#ff923998", // You can change this value
    textColor: "#322f2b", // You can change this value
    secondaryText: "#312c26ca", // You can change this value
    textInvert: "var(--textColor)",
    selectedColor: "rgb(199, 190, 183)", // You can change this value
    rippleColor: "rgba(255, 181, 152, 0.345)", // You can change this value
    bgOpacity: "0.8",
  },
};
const prefersDarkMode = window.matchMedia("(prefers-color-scheme: dark)");
let loading = false;
let editing = false;
let currentUser = null;
let uid = null;
let usersCollection = null;
let allJournals = {};
let allNotes = {}; // { noteId: { id, text, createdAt, status, archivedAt } }
let notesLastModified = 0;
let currentNotesFilter = "active";
let overallDate = new Date();
let todaysDate = overallDate.getDate();
let todaysMonth = overallDate.getMonth();
let todaysYear = overallDate.getFullYear();
let dateString = todaysDate + ":" + todaysMonth + ":" + todaysYear;
let todaysMonthString = todaysMonth + ":" + todaysYear;
let defaultQuestions = {
  title: { type: "small-text", id: "title", lable: "Name Your Day", order: 1 },
  exercise: {
    type: "toggle",
    id: "exercise",
    lable: "Did You Exercise Today?",
    order: 2,
  },
  reading: {
    type: "toggle",
    id: "reading",
    lable: "Did You Read Today?",
    order: 3,
  },
  meditation: {
    type: "toggle",
    id: "meditation",
    lable: "Did You Meditate Today?",
    order: 4,
  },
  feel: {
    type: "slider",
    id: "feel",
    lable: "How did you feel today?",
    order: 5,
    emotes: ["☹️", "🙁", "😐", "🙂", "😄"],
  },
  energylevel: {
    type: "slider",
    id: "energylevel",
    lable: "What was your energy level?",
    order: 6,
    emotes: ["☹️", "🙁", "😐", "🙂", "😄"],
  },
  health: {
    type: "slider",
    id: "health",
    lable: "How was your Health?",
    order: 7,
    emotes: ["☹️", "🙁", "😐", "🙂", "😄"],
  },
  emotions: {
    type: "slider",
    id: "emotions",
    lable: "How did you feel Emotionaly?",
    order: 8,
    emotes: ["💔", "❤️‍🩹", "❤️", "💓", "💖"],
  },
  aboutday: {
    type: "large-text",
    id: "aboutday",
    lable: "Write about your day",
    order: 9,
  },
};
let questions = null;
allJournals = JSON.parse(localStorage.getItem("questions"));
let data = {};
if (allJournals) {
  if (allJournals.hasOwnProperty(todaysMonthString))
    data = allJournals[todaysMonthString][dateString];
} else {
  allJournals = {};
}
let currentTheme = JSON.parse(localStorage.getItem("preferences"))
  ? JSON.parse(localStorage.getItem("preferences")).theme
  : prefersDarkMode
    ? themes.Dark
    : themes.Light;
changeTheme(currentTheme);
if (data && data.questions) {
  questions = data.questions;
  let dataDateString =
    data.date.date + ":" + data.date.month + ":" + data.date.year;
  if (dataDateString != dateString) {
    console.log(dateString, dataDateString);
    let questionKeys = Object.keys(questions);
    for (let i = 0; i < questionKeys.length; i++) {
      delete questions[questionKeys[i]].value;
    }
  }
} else {
  questions = defaultQuestions;
}
loadingStart();
auth.onAuthStateChanged((user) => {
  currentUser = user;
  if (currentUser) {
    loginBtn.style.display = "flex";
    loginBtn.innerText = "Logout";
    profilePicture.src = currentUser.photoURL;
    profilePicture.style.display = "flex";
    profileIcon.style.display = "none";

    uid = currentUser.uid;
    usersCollection = collection(db, uid);

    getDoc(doc(db, uid, "structure")).then((snapshot) => {
      let questionsStructure = snapshot.data();
      if (questionsStructure) {
        questions = questionsStructure;
      } else {
        questionsStructure = window.structuredClone(questions);
        let questionKeys = Object.keys(questionsStructure);
        for (let i = 0; i < questionKeys.length; i++) {
          delete questionsStructure[questionKeys[i]].value;
        }
        createDocument("structure", questionsStructure);
      }
    });
    getDoc(doc(db, uid, todaysMonthString)).then((snapshot) => {
      allJournals[todaysMonthString] = snapshot.data();
      //fixJournals();
      let data = allJournals[todaysMonthString][dateString];
      if (data) {
        questions = data.questions;
        localStorage.setItem(
          "questions",
          JSON.stringify({ date: dateString, questions: questions })
        );
        setupReportSection();
      }
    });
    getdocuments(todaysMonthString);
    loadNotesFromFirestore();
    loadingStop();
  } else {
    loadingStop();
    loginBtn.style.display = "flex";
    loginBtn.innerText = "Login";
    profilePicture.style.display = "none";
    profileIcon.style.display = "flex";
  }
});
let editQuestions = window.structuredClone(questions);
let questionsDom = [];
let sliders = document.getElementsByClassName("emojiSlider");
let toggleButtons = document.getElementsByClassName("yes-no-button");
let currentMonth = todaysMonth;
let currentYear = todaysYear;
let selectedMonth = todaysMonth;
let selectedYear = todaysYear;
let selectedDate = todaysDate;
let selectedDayString = todaysDate + ":" + todaysMonth + ":" + todaysYear;
let selectedMonthString = todaysMonth + ":" + todaysYear;
let currentView = JOURNAL;
let updateTimeout = 500;
let dataChanged = false;
let initialize = true;
let hold = false; //for Dragging in Slider

//Setting initial view ot Report
handleUrlChangeEvent();
window.onpopstate = () => handleUrlChangeEvent();
//Updating the URL based on current View
setupReportSection();
setInterval(() => {
  //this will update the data to the server if certain time passed after an input
  if (updateTimeout > 0) {
    updateTimeout -= 50;
  } else if (dataChanged) {
    // console.log("data changed and updating");
    loadingStart();
    dataChanged = false;

    let Data = {
      date: {
        date: selectedDate,
        month: selectedMonth,
        year: selectedYear,
      },
      questions: questions,
    };
    // console.log(allJournals);
    if (!allJournals[todaysMonthString]) {
      allJournals[todaysMonthString] = {};
    }
    allJournals[todaysMonthString][dateString] = Data;
    localStorage.setItem("questions", JSON.stringify(allJournals));
    createDocument(todaysMonthString, allJournals[todaysMonthString]);
  }
}, 50);

function fixJournals() {
  let tempAllJournals = {};
  tempAllJournals = structuredClone(allJournals);
  Object.keys(tempAllJournals).forEach((monthString) => {
    Object.keys(tempAllJournals[monthString]).forEach((dayString) => {
      if (tempAllJournals[monthString][dateString]) {
        let thismonthString =
          tempAllJournals[monthString][dayString].date.month +
          ":" +
          tempAllJournals[monthString][dayString].date.year;
        if (tempAllJournals[thismonthString]) {
          tempAllJournals[thismonthString][dayString] =
            tempAllJournals[monthString][dayString];
        } else {
          tempAllJournals[thismonthString] = {};
          tempAllJournals[thismonthString][dayString] =
            tempAllJournals[monthString][dayString];
        }
        if (thismonthString != monthString) {
          delete tempAllJournals[monthString][dateString];
        }
      }
    });
  });
  // console.log(tempAllJournals);
  allJournals = structuredClone({});
  allJournals = structuredClone(tempAllJournals);
  // console.log(allJournals);
  //dataChanged = true;
}
function saveQuestionsData() {
  reOrderQuestions(editQuestions);
  let questionsStructure = window.structuredClone(editQuestions);
  let questionKeys = Object.keys(questionsStructure);
  for (let i = 0; i < questionKeys.length; i++) {
    delete questionsStructure[questionKeys[i]].value;
  }
  createDocument("structure", questionsStructure);
}
function windowNavigation(view, subpath) {
  window.history.pushState({}, view, window.location.origin + view + subpath);
}
function createQuestion(questionData, creating = false) {
  let type = questionData.type;
  let question = document.createElement("div");
  let questionEditControlls = document.createElement("div");
  let questionContainer = document.createElement("div");
  question.classList.add("question");
  questionEditControlls.classList.add("editControlls");
  if (!creating) {
    questionEditControlls.classList.add("hidden");
  }
  if (creating) {
    questionContainer.classList.add("questionEditing");
  }
  questionContainer.classList.add("questionContainer");
  questionEditControlls.innerHTML = `
              <div>
                <div class="positionControlls">
                  <div class="drag-handle" style="cursor: grab; padding: 5px; display: flex; align-items: center; justify-content: center; border-radius: 50%;">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="24px" height="24px">
                      <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                      <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
                      <g id="SVGRepo_iconCarrier"> 
                        <g id="Interface / Drag_Vertical"> 
                          <g id="Vector"> 
                            <path d="M14 18C14 18.5523 14.4477 19 15 19C15.5523 19 16 18.5523 16 18C16 17.4477 15.5523 17 15 17C14.4477 17 14 17.4477 14 18Z" stroke="var(--textColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> 
                            <path d="M8 18C8 18.5523 8.44772 19 9 19C9.55228 19 10 18.5523 10 18C10 17.4477 9.55228 17 9 17C8.44772 17 8 17.4477 8 18Z" stroke="var(--textColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> 
                            <path d="M14 12C14 12.5523 14.4477 13 15 13C15.5523 13 16 12.5523 16 12C16 11.4477 15.5523 11 15 11C14.4477 11 14 11.4477 14 12Z" stroke="var(--textColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> 
                            <path d="M8 12C8 12.5523 8.44772 13 9 13C9.55228 13 10 12.5523 10 12C10 11.4477 9.55228 11 9 11C8.44772 11 8 11.4477 8 12Z" stroke="var(--textColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> 
                            <path d="M14 6C14 6.55228 14.4477 7 15 7C15.5523 7 16 6.55228 16 6C16 5.44772 15.5523 5 15 5C14.4477 5 14 5.44772 14 6Z" stroke="var(--textColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> 
                            <path d="M8 6C8 6.55228 8.44772 7 9 7C9.55228 7 10 6.55228 10 6C10 5.44772 9.55228 5 9 5C8.44772 5 8 5.44772 8 6Z" stroke="var(--textColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> 
                          </g> 
                        </g> 
                      </g>
                    </svg>
                  </div>
                </div>
                <div class="detailedEditBtn ripple-button ${!creating ? "" : "hidden"
    }">
                  <i class="fa-solid fa-pen"></i>
                </div>
                <div class="detailedControlls ${creating ? "" : "hidden"}">
                  <div class="delete ripple-button">
                    <i class="fa-solid fa-trash"></i>
                  </div>
                  ${creating
      ? ""
      : `<div class="cancle ripple-button">
                          <i class="fa-solid fa-xmark"></i>
                        </div>`
    }
                  <div class="done ripple-button">
                    <i class="fa-solid fa-check"></i>
                  </div>
                </div>
              </div>
              <div class="detailedControllsContainer ${creating ? "" : "hidden"
    }">
                  ${creating
      ? `<div class="id-input-container">
                      <input
                        type="text"
                        name=""
                        placeholder="Enter a ID for the Question"
                        class="questionId editInput questionIdInvalid"
                      />
                      <div class="id-info ripple-button">
                        <i class="fa-solid fa-question"></i>
                      </div>
                    </div>`
      : ""
    }
                <input
                  type="text"
                  name=""
                  placeholder="Lable"
                  class="questionLable editInput"
                />
              </div>
  `;
  switch (type) {
    case "small-text":
      questionContainer.innerHTML = `
        <input type="text" placeholder="${questionData.lable}" id="${questionData.id
        }" value = "${questionData.value ? questionData.value : ""}"/>
      `;
      questionContainer
        .getElementsByTagName("input")[0]
        .addEventListener("input", (e) => {
          changeQuestionValue(questionData.id, e.target.value);
        });
      break;
    case "toggle":
      questionContainer.innerHTML = `
        <div class="lable">${questionData.lable}</div>
        <div class="yes-no-button" id=${questionData.id}>
        <div class="No">No</div>
          <div class="yes">Yes</div>
          <div class="indicator ${questionData.value == true ? "" : "indicator-off"
        }"></div>
        </div>
        `;
      break;
    case "slider":
      questionContainer.innerHTML = `
          <div class="lable">${questionData.lable}</div>
          <div class="slider" id="${questionData.id}">
            <div class="star-input">
              <span>${questionData.emotes[0]}</span>
              <span>${questionData.emotes[1]}</span>
              <span>${questionData.emotes[2]}</span>
              <span>${questionData.emotes[3]}</span>
              <span>${questionData.emotes[4]}</span>
            </div>
            <input
              type="range"
              class="emojiSlider"
              value=${questionData.value ? questionData.value : "2"}
              max="4"
            />
          </div>
          <div class="emojiEdit ${creating ? "" : "hidden"}">
                <input type="text" class="emojiInput" value="${questionData.emotes[0]
        }"/>
                <input type="text" class="emojiInput" value="${questionData.emotes[1]
        }"/>
                <input type="text" class="emojiInput" value="${questionData.emotes[2]
        }"/>
                <input type="text" class="emojiInput" value="${questionData.emotes[3]
        }"/>
                <input type="text" class="emojiInput" value="${questionData.emotes[4]
        }"/>
          </div>
        `;
      break;
    case "large-text":
      questionContainer.innerHTML = `
          <textarea
            id="${questionData.id}"
            rows="20"
            placeholder="${questionData.lable}"
            oninput="resizeTextbox(this)"
          >${questionData.value ? questionData.value : ""}</textarea>
        `;
      questionContainer
        .getElementsByTagName("textarea")[0]
        .addEventListener("input", (e) => {
          changeQuestionValue(questionData.id, e.target.value);
        });
      break;
    default:
      break;
  }
  let emojiEditContainer =
    questionContainer.getElementsByClassName("emojiEdit")[0];
  let emojiContainer =
    questionContainer.getElementsByClassName("star-input")[0];
  let emojiSlider = questionContainer.getElementsByClassName("emojiSlider")[0];
  let emojiInputs = questionContainer.getElementsByClassName("emojiInput");
  // let upBtn = questionEditControlls.getElementsByClassName("upbtn")[0];
  // let downBtn = questionEditControlls.getElementsByClassName("downbtn")[0];
  let detailedEditBtn =
    questionEditControlls.getElementsByClassName("detailedEditBtn")[0];
  let deleteBtn = questionEditControlls.getElementsByClassName("delete")[0];
  let cancleBtn = questionEditControlls.getElementsByClassName("cancle")[0];
  let doneBtn = questionEditControlls.getElementsByClassName("done")[0];
  let questionDetailedControlls =
    questionEditControlls.getElementsByClassName("detailedControlls")[0];
  let questionDetailedControllsContainer =
    questionEditControlls.getElementsByClassName(
      "detailedControllsContainer"
    )[0];
  let questionIdInput =
    questionEditControlls.getElementsByClassName("questionId")[0];
  let idInfoBtn = questionEditControlls.getElementsByClassName("id-info")[0];
  let questionLableInput =
    questionEditControlls.getElementsByClassName("questionLable")[0];
  questionLableInput.value = questionData.lable;
  if (emojiSlider) initiateEmojiPosition(emojiSlider);
  for (let i = 0; i < emojiInputs.length; i++) {
    const element = emojiInputs[i];
    element.addEventListener("input", (e) => {
      if (e.data == null) element.value = "";
      else {
        element.value = e.data;
        editQuestions[questionData.id].emotes[i] = e.data;
        emojiContainer.children[i].innerText = e.data;
      }
    });
    element.addEventListener("focusout", () => {
      if (element.value == "") {
        element.value = questionData.emotes[i];
        editQuestions[questionData.id].emotes[i] = questionData.emotes[i];
        emojiContainer.children[i].innerText = questionData.emotes[i];
      }
    });
  }
  if (questionIdInput) {
    questionIdInput.addEventListener("input", () => {
      if (questionIdInput.value != "" && idNotTaken(questionIdInput.value)) {
        questionIdInput.classList.remove("questionIdInvalid");
        editQuestions[questionData.id].id = questionIdInput.value;
      } else {
        questionIdInput.classList.add("questionIdInvalid");
        editQuestions[questionData.id].id = questionData.id;
      }
    });
    idInfoBtn.addEventListener("mousedown", () => {
      warningPupup(
        'Think of the question ID as a special code, such as "books" for a question about books. This code helps us organize and identify your questions within the app.',
        () => { },
        true
      );
    });
  }
  questionLableInput.addEventListener("input", (e) => {
    editQuestions[questionData.id].lable = questionLableInput.value;
    if (type == "small-text")
      questionContainer.getElementsByTagName("input")[0].placeholder =
        questionLableInput.value;
    else if (type == "large-text")
      questionContainer.getElementsByTagName("textarea")[0].placeholder =
        questionLableInput.value;
    else
      questionContainer.getElementsByClassName("lable")[0].innerHTML =
        questionLableInput.value;
  });

  if (cancleBtn) {
    cancleBtn.addEventListener("mousedown", () => {
      setTimeout(() => {
        detailedEditBtn.classList.remove("hidden");
        questionDetailedControlls.classList.add("hidden");
        questionDetailedControllsContainer.classList.add("hidden");
        if (emojiEditContainer) emojiEditContainer.classList.add("hidden");
        editQuestions[questionData.id] = {
          ...window.structuredClone(questions[questionData.id]),
          order: editQuestions[questionData.id].order,
        };
        questionLableInput.value = "";
        if (type == "small-text")
          questionContainer.getElementsByTagName("input")[0].placeholder =
            editQuestions[questionData.id].lable;
        else if (type == "large-text")
          questionContainer.getElementsByTagName("textarea")[0].placeholder =
            editQuestions[questionData.id].lable;
        else
          questionContainer.getElementsByClassName("lable")[0].innerHTML =
            editQuestions[questionData.id].lable;
        if (emojiContainer) {
          for (let i = 0; i < emojiContainer.children.length; i++) {
            emojiInputs[i].value = questions[questionData.id].emotes[i];
            emojiContainer.children[i].innerText =
              questions[questionData.id].emotes[i];
          }
        }
      }, 200);
    });
  }
  doneBtn.addEventListener("mousedown", () => {
    setTimeout(() => {
      if (editQuestions[questionData.id].id == NEWQUESTIONID) {
        warningPupup("Please Enter a Valid ID", (e) => { }, true);
      } else {
        detailedEditBtn.classList.remove("hidden");
        questionDetailedControlls.classList.add("hidden");
        questionDetailedControllsContainer.classList.add("hidden");
        if (emojiEditContainer) emojiEditContainer.classList.add("hidden");
      }
    }, 200);
  });
  deleteBtn.addEventListener("mousedown", () => {
    question.remove();
    delete editQuestions[questionData.id];
    delete questionsDom[questionData.id];
    reOrderQuestions(editQuestions);

    Object.keys(editQuestions).forEach(key => {
      if (questionsDom[key]) {
        questionsDom[key].style.order = editQuestions[key].order;
      }
    });

    refreshQuestionStyling();
  });
  // upBtn.addEventListener("mousedown", () => {
  //   questionOrderChangeUp(questionData.id);
  // });
  // downBtn.addEventListener("mousedown", () => {
  //   questionOrderChangeDown(questionData.id);
  // });

  questionEditControlls.addEventListener("mousedown", handleDragStart);
  questionEditControlls.addEventListener("touchstart", handleDragStart, { passive: false });

  detailedEditBtn.addEventListener("mousedown", () => {
    setTimeout(() => {
      detailedEditBtn.classList.add("hidden");
      questionDetailedControlls.classList.remove("hidden");
      questionDetailedControllsContainer.classList.remove("hidden");
      if (emojiEditContainer) emojiEditContainer.classList.remove("hidden");
    }, 200);
  });

  if (questionData.order == 1) {
    question.style.marginTop = "0px";
    question.style.border = "";
    question.style.paddingBottom = "";
  }
  if (questionData.order == Object.keys(questions).length) {
    question.style.border = "none";
    question.style.paddingBottom = "0px";
    question.style.marginTop = "";
  }
  question.style.order = questionData.order;
  question.appendChild(questionEditControlls);
  question.appendChild(questionContainer);
  return question;
}
function setupReportSection() {
  let questionsKeys = Object.keys(questions);

  questionsContainer.innerHTML = "";
  for (let i = 0; i < questionsKeys.length; i++) {
    let question = createQuestion(questions[questionsKeys[i]]);
    questionsContainer.appendChild(question);
    questionsDom[questionsKeys[i]] = question;
  }
  for (let i = 0; i < toggleButtons.length; i++) {
    let yesButton = toggleButtons[i].getElementsByClassName("yes")[0];
    let noButton = toggleButtons[i].getElementsByClassName("No")[0];
    let indicator = toggleButtons[i].getElementsByClassName("indicator")[0];
    let id = toggleButtons[i].id;
    yesButton.addEventListener("mousedown", () => {
      indicator.classList.remove("indicator-off");
      noButton.classList.remove("selectedYesNoBtn");
      yesButton.classList.add("selectedYesNoBtn");
      changeQuestionValue(id, true);
    });
    noButton.addEventListener("mousedown", () => {
      indicator.classList.add("indicator-off");
      yesButton.classList.remove("selectedYesNoBtn");
      noButton.classList.add("selectedYesNoBtn");
      changeQuestionValue(id, false);
    });
    //yes
    toggleButtons[i].addEventListener("swiped-right", () => {
      indicator.classList.remove("indicator-off");
      noButton.classList.remove("selectedYesNoBtn");
      yesButton.classList.add("selectedYesNoBtn");
      changeQuestionValue(id, true);
    });
    //no
    toggleButtons[i].addEventListener("swiped-left", () => {
      indicator.classList.add("indicator-off");
      yesButton.classList.remove("selectedYesNoBtn");
      noButton.classList.add("selectedYesNoBtn");
      changeQuestionValue(id, false);
    });
  }
  for (let i = 0; i < sliders.length; i++) {
    let id = sliders[i].parentElement.id;
    sliders[i].addEventListener("change", (e) => {
      handleEmojiSliderEvent(e, e.x);
    });
    sliders[i].addEventListener("touchstart", (e) => {
      hold = true;
      handleEmojiSliderEvent(e, e.changedTouches[0].pageX);
    });
    sliders[i].addEventListener("mousedown", (e) => {
      hold = true;
      handleEmojiSliderEvent(e, e.x);
    });
    sliders[i].addEventListener("touchmove", (e) => {
      handleEmojiSliderEvent(e, e.changedTouches[0].pageX);
      hold = true;
    });
    sliders[i].addEventListener("mousemove", (e) =>
      handleEmojiSliderEvent(e, e.x)
    );
    sliders[i].addEventListener("touchend", (e) => {
      changeQuestionValue(id, e.target.value);
      hold = false;
    });
    sliders[i].addEventListener("mouseup", (e) => {
      changeQuestionValue(id, e.target.value);
      hold = false;
    });
    initiateEmojiPosition(sliders[i]);
  }
  updateButtons();
}
function getCurrentTime() {
  let dateObj = new Date();
  let hours = dateObj.getHours();
  let minutes = dateObj.getMinutes();
  let seconds = dateObj.getSeconds();
  return [hours, minutes, seconds];
}
function changeQuestionValue(id, value) {
  if (id in questions && questions[id].value != value) {
    // loadingStart();
    questions[id].value = value;
    questions[id].time = getCurrentTime();
    updateTimeout = 2000;
    dataChanged = true;
  }
}
function questionsEdited() {
  loadingStart();
  saveQuestionsData();
  updateTimeout = 500;
  dataChanged = true;
}
function handleUrlChangeEvent() {
  let path = window.location.pathname;
  updateView(path);
}
function handleEmojiSliderEvent(e, x) {
  let parent = e.srcElement.parentElement;
  let sliderRect = parent.children[1].getBoundingClientRect();
  let number = e.srcElement.value;
  let offsetX = x - sliderRect.x;
  let percentage = (offsetX / sliderRect.width) * 100;
  if (offsetX <= sliderRect.width && offsetX >= 0 && hold) {
    parent.children[0].style.left = offsetX + "px";
    e.srcElement.style.background = `linear-gradient(to right, var(--primaryTransparent) ${percentage}%,  var(--secondaryTransparent) ${percentage}%)`;
  }
  for (let i = 0; i < parent.children[0].children.length; i++) {
    if (number == i) {
      parent.children[0].children[i].style.display = "inline-block";
    } else {
      parent.children[0].children[i].style.display = "none";
    }
  }
}
function initiateEmojiPosition(slider) {
  let emoji = slider.parentElement.children[0];
  let number = slider.value;
  let width = slider.getBoundingClientRect().width;
  if (width == 0) width = 250;
  let position = number * (width / (emoji.children.length - 1));
  emoji.style.left = position + "px";
  let percentage = (position / width) * 100;
  slider.style.background = `linear-gradient(to right, var(--primaryTransparent) ${percentage}%,  var(--secondaryTransparent) ${percentage}%)`;
  for (let i = 0; i < emoji.children.length; i++) {
    if (number == i) {
      emoji.children[i].style.display = "inline-block";
    } else {
      emoji.children[i].style.display = "none";
    }
  }
}
function updateReportSection() {
  for (let i = 0; i < sliders.length; i++) {
    initiateEmojiPosition(sliders[i]);
  }
}
function updateView(view) {
  currentView = view;
  switch (currentView) {
    case JOURNAL:
      handleContentChange();
      reportDate.innerText = todaysDate;
      reportMonth.innerText = getMonth(todaysMonth);
      reportYear.innerText = todaysYear;
      title.innerText = "Journal";
      reportBtn.classList.add("selected");
      calanderBtn.classList.remove("selected");
      userBtn.classList.remove("selected");
      notesBtn.classList.remove("selected");
      reportSection.style.display = "block";
      calanderSection.style.display = "none";
      profileSection.style.display = "none";
      notesPageSection.style.display = "none";
      updateReportSection();
      renderNotesBoardList();
      break;
    case CALENDAR:
      title.innerText = "Calendar";
      calanderBtn.classList.add("selected");
      reportBtn.classList.remove("selected");
      userBtn.classList.remove("selected");
      notesBtn.classList.remove("selected");
      reportSection.style.display = "none";
      calanderSection.style.display = "block";
      profileSection.style.display = "none";
      notesPageSection.style.display = "none";
      updateCalander();
      break;
    case PROFILE:
      title.innerText = "Profile";
      userBtn.classList.add("selected");
      reportBtn.classList.remove("selected");
      calanderBtn.classList.remove("selected");
      notesBtn.classList.remove("selected");
      reportSection.style.display = "none";
      calanderSection.style.display = "none";
      profileSection.style.display = "block";
      notesPageSection.style.display = "none";
      break;
    case NOTES:
      title.innerText = "Notes";
      notesBtn.classList.add("selected");
      reportBtn.classList.remove("selected");
      calanderBtn.classList.remove("selected");
      userBtn.classList.remove("selected");
      reportSection.style.display = "none";
      calanderSection.style.display = "none";
      profileSection.style.display = "none";
      notesPageSection.style.display = "block";
      renderNotesPageList();
      break;
    default:
      break;
  }
}
function updateCalander() {
  yearControlls.innerText = currentYear;
  monthControlls.innerText = getMonth(currentMonth);
  populateCalander(currentMonth, currentYear);
}
function populateCalander(month, year) {
  daysContainer.innerHTML = "";
  let daysDom = "";
  let leapYear = isLeapYear(year);
  let prevMonthDays = getDaysInMonth(month - 1, year);
  let daysInMonth = getDaysInMonth(month, year);
  let firstDateDay = getDateDay(1, month, year);
  let lastDateDay = getDateDay(daysInMonth, month, year);
  let currentMonthString = month + ":" + year;
  console.log(allJournals[currentMonthString]);
  let previousMonthString =
    getMonthYearNumber(month - 1, selectedYear).month +
    ":" +
    getMonthYearNumber(month - 1, currentYear).year;
  let nextMonthString =
    getMonthYearNumber(month + 1, currentYear).month +
    ":" +
    getMonthYearNumber(month + 1, currentYear).year;

  if (!allJournals.hasOwnProperty(previousMonthString)) {
    getdocuments(previousMonthString);
  }
  if (!allJournals.hasOwnProperty(currentMonthString)) {
    getdocuments(currentMonthString);
  }

  for (let i = prevMonthDays - firstDateDay + 1; i <= prevMonthDays; i++) {
    let dayContainer = document.createElement("div");
    daysDom = `
    <div class="day otherMonthDay ${selectedDate == i &&
        getMonthYearNumber(month - 1, currentYear).month == selectedMonth &&
        getMonthYearNumber(month - 1, currentYear).year == selectedYear
        ? "selectedDay"
        : ""
      } ${allJournals.hasOwnProperty(previousMonthString)
        ? allJournals[previousMonthString][
          i +
          ":" +
          getMonthYearNumber(month - 1, selectedYear).month +
          ":" +
          getMonthYearNumber(month - 1, currentYear).year
        ]
          ? "trackedDay"
          : ""
        : ""
      }" id="${i +
      ":" +
      getMonthYearNumber(month - 1, currentYear).month +
      ":" +
      getMonthYearNumber(month - 1, currentYear).year
      }">${i}</div>
    `;
    dayContainer.innerHTML = daysDom;
    daysContainer.appendChild(dayContainer);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    let dayContainer = document.createElement("div");
    daysDom = `
    <div class="day ${selectedDate == i && month == selectedMonth && year == selectedYear
        ? "selectedDay"
        : ""
      } ${allJournals.hasOwnProperty(currentMonthString)
        ? allJournals[currentMonthString][i + ":" + month + ":" + year]
          ? "trackedDay"
          : ""
        : ""
      }"
    id="${i + ":" + month + ":" + year}">${i}</div>
    `;
    dayContainer.innerHTML = daysDom;
    daysContainer.appendChild(dayContainer);
    dayContainer.children[0].addEventListener("mousedown", () => {
      daySelected(dayContainer.children[0].id, i, month, year);
    });
  }
  for (let i = 1; i <= 6 - lastDateDay; i++) {
    let dayContainer = document.createElement("div");
    daysDom = `
    <div class="day otherMonthDay ${selectedDate == i &&
        getMonthYearNumber(month + 1, currentYear).month == selectedMonth &&
        getMonthYearNumber(month + 1, currentYear).year == selectedYear
        ? "selectedDay"
        : ""
      } ${allJournals.hasOwnProperty(nextMonthString)
        ? allJournals[nextMonthString][
          i +
          ":" +
          getMonthYearNumber(month + 1, currentYear).month +
          ":" +
          getMonthYearNumber(month + 1, currentYear).year
        ]
          ? "trackedDay"
          : ""
        : ""
      }"
  id="${i +
      ":" +
      getMonthYearNumber(month + 1, currentYear).month +
      ":" +
      getMonthYearNumber(month + 1, currentYear).year
      }">${i}</div>
    `;
    dayContainer.innerHTML = daysDom;
    daysContainer.appendChild(dayContainer);
  }
  refreshSelectedDayInfo();
}
function daySelected(id, date, month, year) {
  selectedDayString = selectedDate + ":" + selectedMonth + ":" + selectedYear;
  selectedMonthString = currentMonth + ":" + currentYear;
  let prevSelectedDay = document.getElementById(selectedDayString);
  let clickedDay = document.getElementById(id);
  selectedDate = date;
  selectedMonth = month;
  selectedYear = year;
  selectedDayString = selectedDate + ":" + selectedMonth + ":" + selectedYear;

  if (prevSelectedDay) prevSelectedDay.classList.remove("selectedDay");
  clickedDay.classList.add("selectedDay");

  refreshSelectedDayInfo();
}
function getFormattedTime(time) {
  if (time[0] >= 12) {
    return (
      time[0] - 12 + " : " + (time[1] < 10 ? "0" + time[1] : time[1]) + " PM"
    );
  } else {
    return time[0] + " : " + (time[1] < 10 ? "0" + time[1] : time[1]) + " AM";
  }
}
function refreshSelectedDayInfo() {
  // console.log("******************");
  // console.log(selectedDayString);
  // console.log(selectedMonthString);
  // console.log(allJournals[selectedMonthString]);
  const date = document.getElementsByClassName("selectedDayDate")[0];
  const questionsContainer = document.getElementsByClassName(
    "selectedDayQuestionsContainer"
  )[0];
  let questionsDom = "";
  date.innerHTML =
    selectedDate + " " + getMonth(selectedMonth) + " " + selectedYear;
  let selectedDayQuestionKeys = null;
  try {
    if (allJournals[selectedMonthString][selectedDayString]) {
      selectedDayQuestionKeys = Object.keys(
        allJournals[selectedMonthString][selectedDayString].questions
      );
      for (let i = 0; i < selectedDayQuestionKeys.length; i++) {
        let question =
          allJournals[selectedMonthString][selectedDayString].questions[
          selectedDayQuestionKeys[i]
          ];
        let value = "";
        if (question.emotes) {
          value = question.emotes[question.value];
        } else if (question.value == true || question.value == false) {
          if (question.value == true) value = "Yes";
          else value = "No";
        } else {
          value = question.value;
        }
        if (question.value != undefined)
          questionsDom += `
      <div class="selectedDayQuestion" style="order:${question.order}">
        <div class="selectedQuestionLable">
          <div>
            ${question.lable}
          </div>
          ${question.time
              ? `
            <div class="selectedQuestionTime">
              ${getFormattedTime(question.time)}
            </div>
          `
              : ""
            }
        </div>
        <div class="selectedQuestionAnswer">${value}</div>
      </div>
        
      `;
      }
      questionsContainer.innerHTML = questionsDom;
    } else {
      questionsContainer.innerHTML = "";
    }
    // Render notes for the selected day
    renderSelectedDayNotes(questionsContainer, selectedDate, selectedMonth, selectedYear);
  } catch (error) {
    // console.error(error);
    questionsContainer.innerHTML = "";
  }
}
function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}
function getDateDay(date, month, year) {
  return new Date(year, month, date).getDay();
}
function getMonthYearNumber(month, year) {
  const d = new Date(year, month);
  return { month: d.getMonth(), year: d.getFullYear() };
}
function getDaysInMonth(month, year) {
  return new Date(year, month + 1, 0).getDate();
}
function getMonth(month) {
  switch (month) {
    case 0:
      return "Jan";
      break;

    case 1:
      return "Feb";
      break;

    case 2:
      return "Mar";
      break;

    case 3:
      return "Apr";
      break;

    case 4:
      return "May";
      break;

    case 5:
      return "Jun";
      break;

    case 6:
      return "Jul";
      break;

    case 7:
      return "Aug";
      break;

    case 8:
      return "Sep";
      break;

    case 9:
      return "Oct";
      break;

    case 10:
      return "Nov";
      break;
    case 11:
      return "Dec";
      break;
    default:
      return "";
      break;
  }
}
function showQuestionsEditControlls() {
  let questionsKeys = Object.keys(questions);
  for (let i = 0; i < questionsKeys.length; i++) {
    let question = questionsDom[questionsKeys[i]];

    question.children[0].classList.remove("hidden");
    question.children[1].classList.add("questionEditing");
  }
}
function hideQuestionsEditControlls() {
  let questionsKeys = Object.keys(questions);
  for (let i = 0; i < questionsKeys.length; i++) {
    let question = questionsDom[questionsKeys[i]];
    question.children[0].classList.add("hidden");
    question.children[0]
      .getElementsByClassName("detailedEditBtn")[0]
      .classList.remove("hidden");
    question.children[0]
      .getElementsByClassName("detailedControlls")[0]
      .classList.add("hidden");
    question.children[0]
      .getElementsByClassName("detailedControllsContainer")[0]
      .classList.add("hidden");
    question.children[1].classList.remove("questionEditing");
  }
}
function questionOrderChangeUp(id) {
  let questionsKeys = Object.keys(editQuestions);
  let currentQuestion = questionsDom[id];
  let order = editQuestions[id].order;
  for (let i = 0; i < questionsKeys.length; i++) {
    let questionOrder = editQuestions[questionsKeys[i]].order;
    if (order - 1 == questionOrder && questionsKeys[i] != id) {
      currentQuestion.style.order = order - 1;
      questionsDom[questionsKeys[i]].style.order =
        editQuestions[questionsKeys[i]].order + 1;
      editQuestions[questionsKeys[i]].order += 1;
      editQuestions[id].order -= 1;
    }
  }
  refreshQuestionStyling();
  scrollTo(questionsDom[id]);
}
function questionOrderChangeDown(id) {
  let questionsKeys = Object.keys(editQuestions);
  let currentQuestion = questionsDom[id];
  let order = editQuestions[id].order;
  for (let i = 0; i < questionsKeys.length; i++) {
    let questionOrder = editQuestions[questionsKeys[i]].order;
    if (order + 1 == questionOrder && questionsKeys[i] != id) {
      currentQuestion.style.order = order + 1;
      questionsDom[questionsKeys[i]].style.order =
        editQuestions[questionsKeys[i]].order - 1;
      editQuestions[questionsKeys[i]].order -= 1;
      editQuestions[id].order += 1;
    }
  }
  refreshQuestionStyling();
  scrollTo(questionsDom[id]);
}
function hidePopup() {
  backdrop.classList.add("hidden");
  addQuestionPopup.classList.add("hidden");
}
function cancleEdit() {
  editing = false;
  editQuestions = window.structuredClone(questions);
  reportEditControlls.classList.add("hidden");
  reportEditBtn.parentElement.classList.remove("hidden");
  hidePopup();
  setupReportSection();
}
function warningPupup(warning, callback, info = false) {
  warningContainer.classList.remove("hidden");
  if (info) {
    warningDone.style.display = "none";
  } else {
    warningDone.style.display = "flex";
  }
  warningContainer.getElementsByClassName("warning")[0].innerText = warning;
  warningCancle.addEventListener(
    "mousedown",
    () => {
      setTimeout(() => {
        callback(false);
        warningContainer.classList.add("hidden");
      }, 100);
    },
    { once: true }
  );
  warningDone.addEventListener(
    "mousedown",
    () => {
      setTimeout(() => {
        callback(true);
        warningContainer.classList.add("hidden");
      }, 100);
    },
    { once: true }
  );
}
function addQuestion(type) {
  let questionData = {
    type: type,
    id: NEWQUESTIONID,
    lable: "enter a lable",
    order: 1,
  };
  if (type == "slider") {
    questionData.emotes = ["☹️", "🙁", "😐", "🙂", "😄"];
  }
  let question = createQuestion(questionData, true);
  let questionsKeys = Object.keys(editQuestions);
  for (let i = 0; i < questionsKeys.length; i++) {
    editQuestions[questionsKeys[i]].order += 1;
    questionsDom[questionsKeys[i]].style.order =
      editQuestions[questionsKeys[i]].order;
  }
  delete editQuestions[questionData.id];
  if (questionsDom[questionData.id]) questionsDom[questionData.id].remove();
  editQuestions[questionData.id] = questionData;
  questionsDom[questionData.id] = question;
  questionsContainer.appendChild(question);
  refreshQuestionStyling();
  reOrderQuestions(editQuestions);
  hidePopup();
  updateButtons();
}
function refreshQuestionStyling() {
  let questionsKeys = Object.keys(questions);
  // console.log(questions);
  for (let i = 0; i < questionsKeys.length; i++) {
    let questionData = editQuestions[questionsKeys[i]];
    let question = questionsDom[questionsKeys[i]];
    if (questionData.order == 1 && question) {
      question.style.marginTop = "0px";
      question.style.border = "";
      question.style.paddingBottom = "";
    }
    if (questionData.order == Object.keys(questions).length) {
      question.style.border = "none";
      question.style.paddingBottom = "0px";
      question.style.marginTop = "";
    } else {
      question.style.border = "";
      question.style.paddingBottom = "";
    }
  }
}
function idNotTaken(value) {
  let notTaken = true;
  let questionsKeys = Object.keys(questions);
  for (let i = 0; i < questionsKeys.length; i++) {
    if (value == questionsKeys[i]) {
      notTaken = false;
    }
  }
  return notTaken;
}
function reOrderQuestions(questions) {
  let questionsKeys = Object.keys(questions);
  let pointer = 1;
  let tempObj = window.structuredClone(questions);
  while (pointer <= questionsKeys.length) {
    let tempKeys = Object.keys(tempObj);
    let smallestObj = tempKeys.length - 1;
    for (let i = tempKeys.length - 1; i >= 0; i--) {
      if (tempObj[tempKeys[smallestObj]].order >= tempObj[tempKeys[i]].order) {
        smallestObj = i;
      }
    }
    questions[tempKeys[smallestObj]].order = pointer;
    delete tempObj[tempKeys[smallestObj]];
    pointer++;
  }
  editQuestions = window.structuredClone(questions);
}
function scrollTo(element) {
  const targetElement = element;
  const windowHeight = window.innerHeight; // Height of the viewport
  const elementHeight = targetElement.clientHeight; // Height of the target element

  // Calculate the scroll position to center the element
  const scrollTo = targetElement.offsetTop - (windowHeight - elementHeight) / 2;

  const duration = 50; // Duration of the scroll animation in milliseconds
  const startTime = performance.now();
  const startScrollPosition = window.scrollY;

  function animateScroll() {
    const currentTime = performance.now();
    const elapsedTime = currentTime - startTime;

    if (elapsedTime < duration) {
      const scrollProgress = elapsedTime / duration;
      const newScrollPosition =
        startScrollPosition + (scrollTo - startScrollPosition) * scrollProgress;
      window.scrollTo(0, newScrollPosition);
      requestAnimationFrame(animateScroll);
    } else {
      window.scrollTo(0, scrollTo);
    }
  }

  requestAnimationFrame(animateScroll);
}
function saveQuestions() {
  editing = false;
  reportEditControlls.classList.add("hidden");
  reportEditBtn.parentElement.classList.remove("hidden");
  hidePopup();
  if (JSON.stringify(editQuestions) != JSON.stringify(questions)) {
    questionsEdited();
  }
  console.log(questions);
  console.log(editQuestions);
  questions = window.structuredClone(editQuestions);
  reOrderQuestions(questions);
  hideQuestionsEditControlls();
  setupReportSection();
}
function loadingStart() {
  loading = true;
  loadingElement.classList.remove("loading-hidden");
}
function loadingStop() {
  loading = false;
  loadingElement.classList.add("loading-hidden");
}
function toggleTransparentBackground() {
  let isAtBottom =
    window.innerHeight + window.scrollY >= document.body.offsetHeight - 10;
  if (isAtBottom || document.body.offsetHeight <= window.innerHeight) {
    navbar.classList.add("transparent-bg");
  } else {
    navbar.classList.remove("transparent-bg");
  }
}
function handleContentChange() {
  const observer = new MutationObserver(() => {
    // Handle content changes, such as dynamically added or removed elements
    toggleTransparentBackground();
  });
  observer.observe(document.body, { childList: true, subtree: true });
}
function getdocuments(monthString) {
  // console.log(monthString);
  if (uid) {
    getDoc(doc(db, uid, monthString))
      .then((snapshot) => {
        data = snapshot.data();
        if (data) {
          // console.log(data);
          allJournals[monthString] = data;
          // console.log(allJournals);
          fixJournals();
          updateCalander();
          loadingStop();
        } else {
          allJournals[monthString] = {};
        }
      })
      .catch((e) => console.log(e));
  }
}
function createDocument(key, data) {
  if (uid) {
    let docRef = doc(db, uid, key);
    setDoc(docRef, data)
      .then(() => {
        loadingStop();
      })
      .catch((e) => {
        console.log(e);
        loadingStop();
      });
  } else {
    setTimeout(() => {
      loadingStop();
    }, 500);
  }
}
function changeTheme(theme) {
  currentTheme = theme;
  const root = document.documentElement; // Select the :root element
  localStorage.setItem("preferences", JSON.stringify({ theme: currentTheme }));
  switch (JSON.stringify(theme)) {
    case JSON.stringify(themes.Light):
      sunMoon.classList.add("moon");
      moonSparkles.style.display = "block";
      sunRays.style.display = "none";
      break;
    case JSON.stringify(themes.Dark):
      sunMoon.classList.remove("moon");
      moonSparkles.style.display = "none";
      sunRays.style.display = "block";
      break;
    default:
      break;
  }
  for (const key in currentTheme) {
    if (theme.hasOwnProperty(key)) {
      root.style.setProperty(`--${key}`, theme[key]);
    }
  }
}
export function monthChange(direction, ripple = true) {
  if (direction === "previous") {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    if (ripple == true) {
      calanderSwipe("left");
    }
  } else if (direction === "next") {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    if (ripple == true) {
      calanderSwipe("right");
    }
  }
  updateCalander();
}
themeBtn.addEventListener("mousedown", () => {
  JSON.stringify(currentTheme) == JSON.stringify(themes.Light)
    ? changeTheme(themes.Dark)
    : changeTheme(themes.Light);
});
document.addEventListener("DOMContentLoaded", function () {
  function toggleTranslucentBackground() {
    if (window.scrollY === 0) {
      navbar.classList.remove("translucent-bg");
    } else {
      navbar.classList.add("translucent-bg");
    }
  }
  // Initial check
  toggleTranslucentBackground();
  window.addEventListener("scroll", toggleTranslucentBackground);
});
document.addEventListener("DOMContentLoaded", function () {
  // Check on initial load
  toggleTransparentBackground();
  // Check on scroll and resize events
  window.addEventListener("scroll", toggleTransparentBackground);
  window.addEventListener("resize", toggleTransparentBackground);
});
loginBtn.addEventListener("mousedown", () => {
  if (currentUser) {
    signOut();
    localStorage.clear();
    allJournals = {};
  } else {
    signIn();
  }
});
reportBtn.addEventListener("mousedown", (e) => {
  windowNavigation(JOURNAL, "");
  updateView(JOURNAL);
});
calanderBtn.addEventListener("mousedown", (e) => {
  if (!editing) {
    updateView(CALENDAR);
    currentMonth = todaysMonth;
    currentYear = todaysYear;
    selectedDate = todaysDate;
    cancleEdit();
    windowNavigation(CALENDAR, "");
    hidePopup();
  } else {
    warningPupup("Changes will not be saved Cancle?", (result) => {
      if (result) {
        currentMonth = todaysMonth;
        currentYear = todaysYear;
        selectedDate = todaysDate;
        cancleEdit();
        windowNavigation(CALENDAR, "");
        updateView(CALENDAR);
        hidePopup();
      }
    });
  }
});
userBtn.addEventListener("mousedown", (e) => {
  if (!editing) {
    cancleEdit();
    windowNavigation(PROFILE, "");
    hidePopup();
    updateView(PROFILE);
  } else {
    warningPupup("Changes will not be saved Cancle?", (result) => {
      if (result) {
        cancleEdit();
        windowNavigation(PROFILE, "");
        updateView(PROFILE);
        hidePopup();
      }
    });
  }
});
notesBtn.addEventListener("mousedown", (e) => {
  if (!editing) {
    cancleEdit();
    windowNavigation(NOTES, "");
    hidePopup();
    updateView(NOTES);
  } else {
    warningPupup("Changes will not be saved Cancle?", (result) => {
      if (result) {
        cancleEdit();
        windowNavigation(NOTES, "");
        updateView(NOTES);
        hidePopup();
      }
    });
  }
});
prevMonthButton.addEventListener("mousedown", () => {
  monthChange("previous");
});
nextMonthButton.addEventListener("mousedown", () => {
  monthChange("next");
});
resetCalanderButton.addEventListener("mousedown", () => {
  currentMonth = todaysMonth;
  currentYear = todaysYear;
  selectedDate = todaysDate;
  selectedMonth = todaysMonth;
  selectedYear = todaysYear;
  selectedMonthString = todaysMonth + ":" + todaysYear;
  selectedDayString = todaysDate + ":" + todaysMonth + ":" + todaysYear;
  calanderSwipe("reset");
  updateCalander();
});
reportEditBtn.addEventListener("mousedown", () => {
  setTimeout(() => {
    editing = true;
    editQuestions = window.structuredClone(questions);
    reportEditControlls.classList.remove("hidden");
    reportEditBtn.parentElement.classList.add("hidden");
    showQuestionsEditControlls();
  }, 100);
});
reportEditCancleBtn.addEventListener("mousedown", () => {
  setTimeout(() => {
    if (!editing) {
      cancleEdit();
    } else {
      warningPupup("Changes will not be saved Cancle?", (result) => {
        if (result) cancleEdit();
      });
    }
  }, 100);
});
reportEditDoneBtn.addEventListener("mousedown", () => {
  setTimeout(() => {
    if (
      editQuestions[NEWQUESTIONID] &&
      editQuestions[NEWQUESTIONID].id == NEWQUESTIONID
    ) {
      warningPupup("Please Enter a valid ID", () => { }, true);
    } else if (
      editQuestions[NEWQUESTIONID] &&
      editQuestions[NEWQUESTIONID].id != NEWQUESTIONID
    ) {
      questions[editQuestions[NEWQUESTIONID].id] = window.structuredClone(
        editQuestions[NEWQUESTIONID]
      );
      editQuestions[editQuestions[NEWQUESTIONID].id] = window.structuredClone(
        editQuestions[NEWQUESTIONID]
      );
      questionsDom[editQuestions[NEWQUESTIONID].id] =
        questionsDom[NEWQUESTIONID];
      delete questionsDom[NEWQUESTIONID];
      delete editQuestions[NEWQUESTIONID];
      delete questions[NEWQUESTIONID];
      saveQuestions();
    } else {
      saveQuestions();
    }
  }, 100);
});
reportAddQuestionBtn.addEventListener("mousedown", (e) => {
  if (addQuestionPopup.classList.contains("hidden")) {
    let height = e.srcElement.offsetHeight + 20;
    addQuestionPopup.style.top = height + "px";
    addQuestionPopup.classList.remove("hidden");
    backdrop.classList.remove("hidden");
  } else {
    hidePopup();
  }
});
backdrop.addEventListener("mousedown", () => {
  hidePopup();
});
addQuestionPopup
  .getElementsByClassName("small-text")[0]
  .addEventListener("mousedown", () => {
    setTimeout(() => {
      addQuestion("small-text");
    }, 100);
  });
addQuestionPopup
  .getElementsByClassName("toggle")[0]
  .addEventListener("mousedown", () => {
    setTimeout(() => {
      addQuestion("toggle");
    }, 100);
  });
addQuestionPopup
  .getElementsByClassName("sliderOption")[0]
  .addEventListener("mousedown", () => {
    setTimeout(() => {
      addQuestion("slider");
    }, 100);
  });
addQuestionPopup
  .getElementsByClassName("large-text")[0]
  .addEventListener("mousedown", () => {
    setTimeout(() => {
      addQuestion("large-text");
    }, 100);
  });

// ========== NOTES SYSTEM ==========

// Load notes from localStorage on startup
(function loadNotesFromLocalStorage() {
  try {
    const cached = JSON.parse(localStorage.getItem("notes"));
    if (cached && typeof cached === "object") {
      allNotes = cached;
    }
    notesLastModified = parseInt(localStorage.getItem("notes_lastModified") || "0");
  } catch (e) {
    allNotes = {};
    notesLastModified = 0;
  }
  renderNotesBoardList();
})();

function saveNotesToLocalStorage() {
  localStorage.setItem("notes", JSON.stringify(allNotes));
  localStorage.setItem("notes_lastModified", String(notesLastModified));
}

// --- Firestore Notes Sync ---
function getNotesCollectionName() {
  return uid + "_notes";
}

function loadNotesFromFirestore() {
  if (!uid) return;
  const colName = getNotesCollectionName();
  // First check the _updated doc
  getDoc(doc(db, colName, "_updated")).then((snapshot) => {
    const data = snapshot.data();
    const remoteLastModified = data ? (data.lastModified || 0) : 0;
    if (remoteLastModified > notesLastModified) {
      // Fetch all notes
      getDocs(collection(db, colName)).then((querySnapshot) => {
        allNotes = {};
        querySnapshot.forEach((docSnap) => {
          if (docSnap.id === "_updated") return;
          const noteData = docSnap.data();
          allNotes[noteData.id] = noteData;
        });
        notesLastModified = remoteLastModified;
        saveNotesToLocalStorage();
        renderNotesBoardList();
        if (currentView === NOTES) renderNotesPageList();
      });
    }
  }).catch((e) => console.log("Notes sync error:", e));
}

function saveNoteToFirestore(note) {
  if (!uid) return;
  const colName = getNotesCollectionName();
  const now = Date.now();
  notesLastModified = now;
  saveNotesToLocalStorage();
  setDoc(doc(db, colName, note.id), note).catch((e) => console.log("Note save error:", e));
  setDoc(doc(db, colName, "_updated"), { lastModified: now }).catch((e) => console.log("Updated marker save error:", e));
}

function deleteNoteFromFirestore(noteId) {
  if (!uid) return;
  const colName = getNotesCollectionName();
  const now = Date.now();
  notesLastModified = now;
  saveNotesToLocalStorage();
  deleteDoc(doc(db, colName, noteId)).catch((e) => console.log("Note delete error:", e));
  setDoc(doc(db, colName, "_updated"), { lastModified: now }).catch((e) => console.log("Updated marker save error:", e));
}

// --- CRUD ---
function addNote(text) {
  if (!text || !text.trim()) return;
  const now = Date.now();
  const note = {
    id: "note_" + now,
    text: text.trim(),
    createdAt: now,
    status: "active",
    archivedAt: null,
  };
  allNotes[note.id] = note;
  saveNotesToLocalStorage();
  saveNoteToFirestore(note);
  renderNotesBoardList();
  if (currentView === NOTES) renderNotesPageList();
}

function archiveNote(noteId) {
  const note = allNotes[noteId];
  if (!note) return;
  note.status = "archived";
  note.archivedAt = Date.now();
  allNotes[noteId] = note;
  saveNotesToLocalStorage();
  saveNoteToFirestore(note);
  // Animate out then re-render
  const el = document.querySelector(`[data-note-id="${noteId}"]`);
  if (el) {
    el.classList.add("noteArchiving");
    setTimeout(() => {
      renderNotesBoardList();
      if (currentView === NOTES) renderNotesPageList();
    }, 300);
  } else {
    renderNotesBoardList();
    if (currentView === NOTES) renderNotesPageList();
  }
}

function deleteNote(noteId) {
  warningPupup("Delete this note?", (confirmed) => {
    if (confirmed) {
      delete allNotes[noteId];
      saveNotesToLocalStorage();
      deleteNoteFromFirestore(noteId);
      renderNotesBoardList();
      if (currentView === NOTES) renderNotesPageList();
    }
  });
}

// --- Rendering: Journal page notes board ---
function createNoteItemElement(note, showDate = false) {
  const item = document.createElement("div");
  item.classList.add("noteItem");
  item.dataset.noteId = note.id;

  const isArchived = note.status === "archived";

  // Checkbox (only for active notes)
  if (!isArchived) {
    const checkbox = document.createElement("div");
    checkbox.classList.add("noteCheckbox");
    checkbox.innerHTML = '<i class="fa-solid fa-check"></i>';
    checkbox.addEventListener("mousedown", () => archiveNote(note.id));
    item.appendChild(checkbox);
  } else {
    const statusIcon = document.createElement("div");
    statusIcon.classList.add("noteCheckbox");
    statusIcon.style.borderColor = "var(--primary)";
    statusIcon.style.background = "var(--primaryTransparent)";
    statusIcon.innerHTML = '<i class="fa-solid fa-check" style="opacity:1"></i>';
    statusIcon.style.pointerEvents = "none";
    item.appendChild(statusIcon);
  }

  // Text
  const textEl = document.createElement("div");
  textEl.classList.add("noteText");
  if (isArchived) textEl.classList.add("noteTextArchived");
  textEl.textContent = note.text;
  item.appendChild(textEl);

  // Date (optional)
  if (showDate) {
    const dateEl = document.createElement("div");
    dateEl.classList.add("noteDate");
    const d = new Date(note.createdAt);
    dateEl.textContent = d.getDate() + " " + getMonth(d.getMonth());
    item.appendChild(dateEl);
  }

  // Delete
  const deleteBtn = document.createElement("div");
  deleteBtn.classList.add("noteDelete");
  deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
  deleteBtn.addEventListener("mousedown", () => deleteNote(note.id));
  item.appendChild(deleteBtn);

  return item;
}

function renderNotesBoardList() {
  notesList.innerHTML = "";
  // Get only active notes for the board, sorted newest first
  const activeNotes = Object.values(allNotes)
    .filter((n) => n.status === "active")
    .sort((a, b) => b.createdAt - a.createdAt);

  for (const note of activeNotes) {
    notesList.appendChild(createNoteItemElement(note, false));
  }
}

// --- Rendering: Full notes page (grouped by month → day) ---
function renderNotesPageList() {
  notesPageList.innerHTML = "";
  let filteredNotes = Object.values(allNotes);
  if (currentNotesFilter === "active") {
    filteredNotes = filteredNotes.filter((n) => n.status === "active");
  } else if (currentNotesFilter === "archived") {
    filteredNotes = filteredNotes.filter((n) => n.status === "archived");
  }
  // Sort newest first
  filteredNotes.sort((a, b) => b.createdAt - a.createdAt);

  if (filteredNotes.length === 0) {
    const empty = document.createElement("div");
    empty.style.textAlign = "center";
    empty.style.padding = "40px 0";
    empty.style.opacity = "0.4";
    empty.style.fontSize = "18px";
    empty.textContent = "No notes";
    notesPageList.appendChild(empty);
    return;
  }

  // Group by month-year
  const groups = {};
  for (const note of filteredNotes) {
    const d = new Date(note.createdAt);
    const monthKey = d.getMonth() + ":" + d.getFullYear();
    if (!groups[monthKey]) groups[monthKey] = {};
    const dayKey = d.getDate();
    if (!groups[monthKey][dayKey]) groups[monthKey][dayKey] = [];
    groups[monthKey][dayKey].push(note);
  }

  // Render groups (already sorted by note order within)
  const monthKeys = Object.keys(groups);
  // Sort month keys newest first
  monthKeys.sort((a, b) => {
    const [ma, ya] = a.split(":").map(Number);
    const [mb, yb] = b.split(":").map(Number);
    if (ya !== yb) return yb - ya;
    return mb - ma;
  });

  for (const mk of monthKeys) {
    const [month, year] = mk.split(":").map(Number);
    const monthGroup = document.createElement("div");
    monthGroup.classList.add("notesMonthGroup");

    const monthLabel = document.createElement("div");
    monthLabel.classList.add("notesMonthLabel");
    monthLabel.textContent = getMonth(month) + " " + year;
    monthGroup.appendChild(monthLabel);

    // Sort days newest first
    const dayKeys = Object.keys(groups[mk]).map(Number).sort((a, b) => b - a);

    for (const dk of dayKeys) {
      const dayGroup = document.createElement("div");
      dayGroup.classList.add("notesDayGroup");

      const dayLabel = document.createElement("div");
      dayLabel.classList.add("notesDayLabel");
      dayLabel.textContent = dk + " " + getMonth(month);
      dayGroup.appendChild(dayLabel);

      const dayItems = document.createElement("div");
      dayItems.classList.add("notesDayItems");

      for (const note of groups[mk][dk]) {
        dayItems.appendChild(createNoteItemElement(note, false));
      }

      dayGroup.appendChild(dayItems);
      monthGroup.appendChild(dayGroup);
    }

    notesPageList.appendChild(monthGroup);
  }
}

// --- Rendering: Calendar selected day notes ---
function renderSelectedDayNotes(container, day, month, year) {
  // Remove any previous notes section
  const prev = container.parentElement.querySelector(".selectedDayNotesContainer");
  if (prev) prev.remove();

  // Find notes for this date
  const dayNotes = Object.values(allNotes).filter((n) => {
    const d = new Date(n.createdAt);
    return d.getDate() === day && d.getMonth() === month && d.getFullYear() === year;
  });

  if (dayNotes.length === 0) return;

  dayNotes.sort((a, b) => a.createdAt - b.createdAt);

  const notesContainer = document.createElement("div");
  notesContainer.classList.add("selectedDayNotesContainer");

  const label = document.createElement("div");
  label.classList.add("selectedDayNotesLabel");
  label.textContent = "📝 Notes";
  notesContainer.appendChild(label);

  for (const note of dayNotes) {
    const noteEl = document.createElement("div");
    noteEl.classList.add("selectedDayNoteItem");

    const statusEl = document.createElement("div");
    statusEl.classList.add("selectedDayNoteStatus");
    statusEl.textContent = note.status === "archived" ? "✓" : "○";
    noteEl.appendChild(statusEl);

    const textEl = document.createElement("div");
    textEl.classList.add("selectedDayNoteText");
    if (note.status === "archived") textEl.classList.add("archived");
    textEl.textContent = note.text;
    noteEl.appendChild(textEl);

    notesContainer.appendChild(noteEl);
  }

  container.parentElement.appendChild(notesContainer);
}

// --- Notes Board Event Handlers ---
addNoteBtn.addEventListener("mousedown", () => {
  if (noteInputContainer.classList.contains("hidden")) {
    noteInputContainer.classList.remove("hidden");
    addNoteBtn.classList.add("noteInputOpen");
    setTimeout(() => noteInput.focus(), 100);
  } else {
    noteInputContainer.classList.add("hidden");
    addNoteBtn.classList.remove("noteInputOpen");
    noteInput.value = "";
  }
});

noteInputConfirm.addEventListener("mousedown", () => {
  setTimeout(() => {
    const text = noteInput.value;
    if (text.trim()) {
      addNote(text);
      noteInput.value = "";
      noteInput.focus();
    }
  }, 100);
});

noteInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    const text = noteInput.value;
    if (text.trim()) {
      addNote(text);
      noteInput.value = "";
    }
  }
});

// --- Notes Page Filter Handlers ---
for (let i = 0; i < notesFilterBtns.length; i++) {
  notesFilterBtns[i].addEventListener("mousedown", () => {
    setTimeout(() => {
      for (let j = 0; j < notesFilterBtns.length; j++) {
        notesFilterBtns[j].classList.remove("notesFilterActive");
      }
      notesFilterBtns[i].classList.add("notesFilterActive");
      currentNotesFilter = notesFilterBtns[i].dataset.filter;
      renderNotesPageList();
    }, 100);
  });
}

// --- DRAG AND DROP LOGIC ---

let isDragging = false;
let currentDraggedItem = null;
let dragPlaceholder = null;
let dragOffsetY = 0;
let lastMouseY = 0;
let autoScrollSpeed = 0;
let scrollInterval = null;
let lastSwappedElement = null;
let lastSwapTime = 0;
const SWAP_COOLDOWN_MS = 200;

const questionsContainerEl = document.getElementsByClassName("questionsContainer")[0];

function handleDragStart(e) {
  if (!editing) return;

  if (e.target.closest('.detailedEditBtn') ||
    e.target.closest('.detailedControlls') ||
    e.target.closest('.detailedControllsContainer') ||
    e.target.tagName === 'INPUT' ||
    e.target.tagName === 'TEXTAREA') {
    return;
  }

  const questionDiv = e.target.closest(".question");
  if (!questionDiv) return;

  isDragging = true;
  currentDraggedItem = questionDiv;
  lastSwappedElement = null;

  const rect = currentDraggedItem.getBoundingClientRect();
  const containerRect = questionsContainerEl.getBoundingClientRect();

  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  dragOffsetY = clientY - rect.top;
  lastMouseY = clientY;

  // Create Placeholder
  dragPlaceholder = document.createElement('div');
  dragPlaceholder.classList.add('drag-placeholder');
  dragPlaceholder.style.width = rect.width + "px";
  dragPlaceholder.style.height = rect.height + "px";
  dragPlaceholder.style.order = currentDraggedItem.style.order;
  dragPlaceholder.style.marginBottom = "10px";

  questionsContainerEl.appendChild(dragPlaceholder);

  // Setup Dragged Item styles
  currentDraggedItem.style.width = rect.width + "px";
  currentDraggedItem.style.height = rect.height + "px";
  currentDraggedItem.style.position = "absolute";
  currentDraggedItem.style.zIndex = "1000";
  currentDraggedItem.style.left = "20px";
  currentDraggedItem.classList.add("dragging");

  // Set initial position
  updateDraggedItemPosition();

  window.addEventListener("mousemove", handleDragMove, { passive: false });
  window.addEventListener("touchmove", handleDragMove, { passive: false });
  window.addEventListener("mouseup", handleDragEnd);
  window.addEventListener("touchend", handleDragEnd);

  startAutoScroll();
}

// Helper to keep the dragged item under the mouse, even during scroll
function updateDraggedItemPosition() {
  if (!currentDraggedItem) return;
  const containerRect = questionsContainerEl.getBoundingClientRect();

  // Calculate top relative to the container
  let newTop = lastMouseY - containerRect.top - dragOffsetY;

  // Boundary checks
  const maxTop = containerRect.height - currentDraggedItem.offsetHeight;
  if (newTop < 0) newTop = 0;
  if (newTop > maxTop) newTop = maxTop;

  currentDraggedItem.style.top = newTop + "px";
}

function handleDragMove(e) {
  if (!isDragging || !currentDraggedItem) return;
  e.preventDefault();

  // Update global mouse position
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  lastMouseY = clientY;

  updateDraggedItemPosition();

  // Calculate Scroll Speed based on viewport proximity
  const viewportHeight = window.innerHeight;
  if (clientY < 100) {
    autoScrollSpeed = -15; // Faster scroll up
  } else if (clientY > viewportHeight - 100) {
    autoScrollSpeed = 15; // Faster scroll down
  } else {
    autoScrollSpeed = 0;
  }

  checkSwap(lastMouseY);
}

function startAutoScroll() {
  if (scrollInterval) clearInterval(scrollInterval);
  scrollInterval = setInterval(() => {
    if (autoScrollSpeed !== 0) {
      window.scrollBy(0, autoScrollSpeed);
      updateDraggedItemPosition();
      checkSwap(lastMouseY);
    }
  }, 16);
}

function checkSwap(mouseY) {
  // Get all siblings and SORT them visually by their order.
  const siblings = Array.from(questionsContainerEl.children)
    .filter(c => c !== currentDraggedItem && c !== dragPlaceholder && c.classList.contains('question'))
    .sort((a, b) => parseInt(a.style.order) - parseInt(b.style.order));

  const currentOrder = parseInt(dragPlaceholder.style.order);

  // Find the visual index of the placeholder among sorted siblings
  // We search for the first element that comes AFTER our placeholder
  const indexBelow = siblings.findIndex(s => parseInt(s.style.order) > currentOrder);

  let neighborAbove, neighborBelow;

  if (indexBelow === -1) {
    // We are at the bottom, so the neighbor above is the last element
    neighborAbove = siblings[siblings.length - 1];
    neighborBelow = null;
  } else if (indexBelow === 0) {
    // We are at the top
    neighborAbove = null;
    neighborBelow = siblings[0];
  } else {
    // We are in the middle
    neighborAbove = siblings[indexBelow - 1];
    neighborBelow = siblings[indexBelow];
  }

  const now = Date.now();

  // Check Swap Up
  if (neighborAbove && (lastSwappedElement !== neighborAbove || (now - lastSwapTime > SWAP_COOLDOWN_MS))) {
    const box = neighborAbove.getBoundingClientRect();
    // Swap if mouse crosses into the upper item's territory (bottom 30%)
    if (mouseY < (box.bottom - box.height * 0.3)) {
      swapOrders(dragPlaceholder, neighborAbove);
      return;
    }
  }

  // Check Swap Down
  if (neighborBelow && (lastSwappedElement !== neighborBelow || (now - lastSwapTime > SWAP_COOLDOWN_MS))) {
    const box = neighborBelow.getBoundingClientRect();
    // Swap if mouse crosses into the lower item's territory (top 30%)
    if (mouseY > (box.top + box.height * 0.3)) {
      swapOrders(dragPlaceholder, neighborBelow);
      return;
    }
  }
}

function swapOrders(item1, item2) {
  const temp = item1.style.order;
  item1.style.order = item2.style.order;
  item2.style.order = temp;
  lastSwappedElement = item2;
  lastSwapTime = Date.now();
}

function handleDragEnd(e) {
  if (!isDragging || !currentDraggedItem) return;

  isDragging = false;
  clearInterval(scrollInterval);
  autoScrollSpeed = 0;
  lastSwappedElement = null;

  window.removeEventListener("mousemove", handleDragMove);
  window.removeEventListener("touchmove", handleDragMove);
  window.removeEventListener("mouseup", handleDragEnd);
  window.removeEventListener("touchend", handleDragEnd);

  // Apply Final Order
  const finalOrder = dragPlaceholder.style.order;
  currentDraggedItem.style.order = finalOrder;

  dragPlaceholder.remove();
  dragPlaceholder = null;

  // Reset Styles
  currentDraggedItem.classList.remove("dragging");
  currentDraggedItem.style.position = "";
  currentDraggedItem.style.top = "";
  currentDraggedItem.style.left = "";
  currentDraggedItem.style.width = "";
  currentDraggedItem.style.height = "";
  currentDraggedItem.style.zIndex = "";

  // Sync Data Model
  const allQuestions = Array.from(questionsContainerEl.children);
  for (const q of allQuestions) {
    // Find the ID associated with this DOM element
    const id = Object.keys(questionsDom).find(key => questionsDom[key] === q);
    if (id && editQuestions[id]) {
      editQuestions[id].order = parseInt(q.style.order);
    }
  }

  refreshQuestionStyling();
}