var questions = []
var i = 0
var count = 0
var score = 0
var Ansgiven = [] // This will be properly loaded from localStorage
var previousQuestionIndex = null
var topicName = ''
const submitSound = document.getElementById('submit-sound')

const uniqueKey = "G6_Operations With Decimals"

// Helper function to save data in local storage under the unique key
function saveToLocalStorage (key, value) {
  let storageData = JSON.parse(localStorage.getItem(uniqueKey)) || {}
  storageData[key] = value
  localStorage.setItem(uniqueKey, JSON.stringify(storageData))
}

// Helper function to get data from local storage under the unique key
function getFromLocalStorage (key) {
  let storageData = JSON.parse(localStorage.getItem(uniqueKey)) || {}
  return storageData[key]
}

// Fetch the questions from the JSON file
fetch('questions.json')
  .then(response => response.json())
  .then(data => {
    // Get the selected topic from the URL
    const urlParams = new URLSearchParams(window.location.search)
    topicName = urlParams.get('topic')

    // Find the questions for the selected topic
    const selectedTopic = data.topics.find(t => t.heading === topicName)

    if (selectedTopic) {
      questions = selectedTopic.questions
      count = questions.length

      // Initialize Ansgiven array with proper length
      // Load previously saved answers from localStorage
      const savedAnswers = getFromLocalStorage('Ansgiven')
      if (savedAnswers && Array.isArray(savedAnswers) && savedAnswers.length === count) {
        Ansgiven = savedAnswers
      } else {
        // Initialize with null values for all questions
        Ansgiven = new Array(count).fill(null)
      }

      // Store total number of questions
      saveToLocalStorage(topicName + '_totalQuestions', count)

      // Load the heading from the selected topic
      document.getElementById('heading').innerText = topicName || 'PS'
      
      // Load current question index from localStorage if available
      const savedIndex = getFromLocalStorage('currentQuestionIndex')
      if (savedIndex !== undefined && savedIndex !== null && savedIndex < count) {
        i = savedIndex
      }
      
      loadButtons()
      loadQuestion(i)

      // Store topics in local storage for the results page
      const topics = JSON.parse(localStorage.getItem('topics')) || []
      if (!topics.find(t => t.heading === topicName)) {
        topics.push(selectedTopic)
        saveToLocalStorage('topics', topics)
      }
    } else {
      document.getElementById('heading').innerText = 'Topic not found'
      document.getElementById('buttonContainer').innerHTML =
        'No questions available for this topic.'
    }
  })

function loadButtons () {
  var buttonContainer = document.getElementById('buttonContainer')
  buttonContainer.innerHTML = '' // Clear previous buttons
  for (var j = 0; j < questions.length; j++) {
    var btn = document.createElement('button')
    btn.className = 'btnButton btn smallbtn'
    btn.innerHTML = 'Q' + (j + 1)
    btn.setAttribute('onclick', 'abc(' + (j + 1) + ')')

    // Check if the topic has been completed and disable the button if necessary
    if (getFromLocalStorage(topicName + '_completed')) {
      btn.classList.add('disabled-btn')
      btn.disabled = true
    }

    buttonContainer.appendChild(btn)
  }
  // Update button styles based on answered questions
  updateButtonStyles()
}
//////////////for rendering fraction inputs//////////////////

function renderQuestionText (questionParts, questionElement) {
  questionElement.innerHTML = '' // Clear old content

  questionParts.forEach(part => {
    if (typeof part === 'string') {
      // Create a temporary div to parse HTML content
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = part

      // If the string contains HTML tags, append as HTML
      if (part.includes('<') && part.includes('>')) {
        // Append all child nodes from the temporary div
        while (tempDiv.firstChild) {
          questionElement.appendChild(tempDiv.firstChild)
        }
      } else {
        // Plain text, append as text node
        questionElement.appendChild(document.createTextNode(part))
      }
    } else if (part.fraction) {
      const { whole, numerator, denominator } = part.fraction

      const span = document.createElement('span')
      span.className = 'mixed-fraction'

      if (whole !== undefined && whole !== '') {
        span.innerHTML = `
          <span class="whole">${whole}</span>
          <span class="fraction">
            <span class="numerator">${numerator}</span>
            <span class="denominator">${denominator}</span>
          </span>
        `
      } else {
        // Simple fraction only
        span.innerHTML = `
            <span class="whole">&nbsp;</span>

          <span class="fraction">
            <span class="numerator">${numerator}</span>
            <span class="denominator">${denominator}</span>
          </span>
        `
      }
      questionElement.appendChild(span)
    }
  })
}

function loadQuestion (index) {
  var randomQuestion = questions[index]

  if (!randomQuestion) {
    console.error('No question found at index:', index)
    return
  }

  // Set question text
  var questionElement = document.getElementById('question')
  // questionElement.innerHTML = randomQuestion.question // Set the question text

  /////////////////Fraction format for questions////////////////

  if (Array.isArray(randomQuestion.question)) {
    renderQuestionText(randomQuestion.question, questionElement)
  } else {
    questionElement.innerHTML = randomQuestion.question
  }

  // Display question image in picdiv
  var picDiv = document.getElementById('picdiv')
  picDiv.innerHTML = '' // Clear previous content

  if (randomQuestion.image) {
    const element = document.querySelector('.question-image-area')
    element.style.display = 'block'
    picDiv.style.display = 'flex'
    const questionQuentent = document.querySelector('.question-content')
    questionQuentent.style.display = 'flex'
    var questionImage = document.createElement('img')
    questionImage.src = randomQuestion.image
    questionImage.alt = 'Question Image'
    questionImage.style.maxWidth = '100%'
    questionImage.style.maxHeight = '300px'
    questionImage.style.objectFit = 'contain'
    questionImage.style.borderRadius = '8px'
    picDiv.appendChild(questionImage)
  } else {
    // Display placeholder text if no image
    picDiv.style.display = 'none'
    const element = document.querySelector('.question-image-area')
    element.style.display = 'none'

    const questionQuentent = document.querySelector('.question-content')
    questionQuentent.style.display = 'block'
  }

  // Check if there is a sound associated with the question
  if (randomQuestion.questionSound) {
    var soundButton = document.createElement('button')
    soundButton.className = 'btn btn-sound'
    soundButton.innerText = '🔊 Play Sound'
    soundButton.onclick = function () {
      var sound = new Audio(randomQuestion.questionSound)
      sound.play()
    }
    questionElement.appendChild(soundButton)
  }
  // ✅ Always show question text for addition questions
if (randomQuestion.type === "addition") {
  if (Array.isArray(randomQuestion.question)) {
    renderQuestionText(randomQuestion.question, questionElement)
  } else {
    questionElement.innerHTML = randomQuestion.question
  }
}
else if (!(randomQuestion.input && Array.isArray(randomQuestion.input))) {
  if (Array.isArray(randomQuestion.question)) {
    renderQuestionText(randomQuestion.question, questionElement)
  } else {
    questionElement.innerHTML = randomQuestion.question
  }
}
else {
  questionElement.innerHTML = ''
}


  // Get options element
  var optionsElement = document.getElementById('options')
  optionsElement.innerHTML = '' // Clear existing options

  if (randomQuestion.type === "addition") {
  renderAdditionQuestion(randomQuestion, optionsElement, index);
  updateButtonVisibility();
  updateButtonStyles();
  updateButtonText();
  return;
}

  // Check if this question has input fields instead of options
  if (randomQuestion.input && Array.isArray(randomQuestion.input)) {
    // Handle input type questions
    loadInputQuestion(randomQuestion, optionsElement, index)
  } else if (randomQuestion.options) {
    // Handle regular option-based questions
    loadOptionQuestion(randomQuestion, optionsElement, index)
  }

  // Update button visibility based on whether an answer is selected
  updateButtonVisibility()
  // Update button styles
  updateButtonStyles()
  // Update the Next button or Submit Answers button
  updateButtonText()
}

function renderAdditionQuestion(question, optionsElement, index) {
  optionsElement.innerHTML = "";

  const grid = document.createElement("div");
  grid.className = "addition-grid";

  let inputIndex = 0;

  // 🔹 Determine max digit columns
  const cols = Math.max(
    question.layout.top.length,
    question.layout.bottom.length,
    question.layout.result.length
  );

  // 🔹 Normalize rows (RIGHT aligned)
  const normalize = (arr = []) => {
    const copy = [...arr];
    while (copy.length < cols) copy.unshift(null);
    return copy;
  };

  const carry  = normalize(question.layout.carry);
  const top    = normalize(question.layout.top);
  const bottom = normalize(question.layout.bottom);
  const result = normalize(question.layout.result);

  /* ================= Carry Row ================= */
  grid.appendChild(document.createElement("div")); // empty (+ column)

  carry.forEach(val => {
    const cell = document.createElement("div");
    cell.className = "cell carry";

    if (val === "_") {
      const input = document.createElement("input");
      input.className = "addition-input carry-input answer-input";
      input.maxLength = 1;
      input.dataset.index = inputIndex++;
      input.addEventListener("input", handleInputAnswerChange);
      cell.appendChild(input);
    } else {
      cell.innerText = val ?? "";
    }

    grid.appendChild(cell);
  });

  /* ================= Top Row ================= */
  grid.appendChild(document.createElement("div")); // empty (+ column)

  top.forEach(val => {
  const cell = document.createElement("div");
  cell.className = "cell digit";

  if (val === "_") {
    const input = document.createElement("input");
    input.className = "addition-input answer-input";
    input.maxLength = 1;
    input.dataset.index = inputIndex++;
    input.addEventListener("input", handleInputAnswerChange);
    cell.appendChild(input);
  } else {
    cell.innerText = val ?? "";
  }

  grid.appendChild(cell);
});


  /* ================= Bottom Row ================= */
  const plusCell = document.createElement("div");
  plusCell.className = "cell plus";
  plusCell.innerText = "-";
  grid.appendChild(plusCell);

  bottom.forEach(val => {
    const cell = document.createElement("div");
    cell.className = "cell digit";

    if (val === "_") {
      const input = document.createElement("input");
      input.className = "addition-input answer-input";
      input.maxLength = 1;
      input.dataset.index = inputIndex++;
      input.addEventListener("input", handleInputAnswerChange);
      cell.appendChild(input);
    } else {
      cell.innerText = val ?? "";
    }

    grid.appendChild(cell);
  });

  /* ================= Line ================= */
  const line = document.createElement("div");
  line.className = "addition-line";
  line.style.gridColumn = `1 / span ${cols + 1}`;
  grid.appendChild(line);

  /* ================= Result Row ================= */
  grid.appendChild(document.createElement("div")); // empty (+ column)

  result.forEach(val => {
    const cell = document.createElement("div");
    cell.className = "cell result";

    if (val === "_") {
      const input = document.createElement("input");
      input.className = "addition-input answer-input";
      input.maxLength = 1;
      input.dataset.index = inputIndex++;
      input.addEventListener("input", handleInputAnswerChange);
      cell.appendChild(input);
    } else {
      cell.innerText = val ?? "";
    }

    grid.appendChild(cell);
  });

  optionsElement.style.display = "flex";
  optionsElement.style.justifyContent = "center";
  optionsElement.style.alignItems = "center";
  optionsElement.appendChild(grid);

  /* ================= Restore Answers ================= */
  const saved = Ansgiven[index]
if (saved) {
  grid
    .querySelectorAll('.addition-input:not(.carry-input)')
    .forEach((inp, i) => {
      inp.value = saved[i] || ''
    })
}

}



function loadInputQuestion(randomQuestion, optionsElement, index) {
  // Set up styling for input questions
  optionsElement.innerHTML = '';
  optionsElement.style.display = 'flex';
  optionsElement.style.flexDirection = 'column';
  optionsElement.style.alignItems = 'center';
  optionsElement.classList.add('input-question');

  // Create a container for the question with embedded inputs
  var questionContainer = document.createElement('div');
  questionContainer.className = 'question-container';
  questionContainer.style.display = 'flex';
  questionContainer.style.flexWrap = 'wrap';
  questionContainer.style.justifyContent = 'center';
  questionContainer.style.alignItems = 'center';
  questionContainer.style.gap = '5px';
  questionContainer.style.fontSize = '1.5em';
  questionContainer.style.textAlign = 'center';

  let inputIndex = 0;

  // Helper to create dropdown
  function createDropdown() {
    let select = document.createElement('select');
    select.className = 'answer-input dropdown-input';
    select.dataset.index = inputIndex;

    let defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = 'Select';
    select.appendChild(defaultOpt);

    if (randomQuestion.operators && Array.isArray(randomQuestion.operators)) {
      randomQuestion.operators.forEach(op => {
        let option = document.createElement('option');
        option.value = op;
        option.textContent = op;
        select.appendChild(option);
      });
    }

    select.addEventListener('change', handleInputAnswerChange);
    inputIndex++;
    return select;
  }

  // Check if question is an array (fractions / mixed content)
  if (Array.isArray(randomQuestion.question)) {
    randomQuestion.question.forEach(part => {
      if (typeof part === 'string') {
        // Split by dropdown OR normal input
        let segments = part.split(/(<drop>_____<\/drop>|______)/g);

        segments.forEach(seg => {
          if (!seg) return;

          // Handle line breaks inside text
          if (seg.includes('<br>')) {
            let brParts = seg.split('<br>');
            brParts.forEach((brPart, brIdx) => {
              if (brPart.trim()) {
                let span = document.createElement('span');
                span.innerHTML = brPart;
                questionContainer.appendChild(span);
              }
              if (brIdx < brParts.length - 1) {
                questionContainer.appendChild(document.createElement('br'));
                let lineBreak = document.createElement('div');
                lineBreak.style.flexBasis = '100%';
                lineBreak.style.height = '0';
                questionContainer.appendChild(lineBreak);
              }
            });
          }

          // Dropdown placeholder
          else if (seg === '<drop>_____</drop>') {
            questionContainer.appendChild(createDropdown());
          }

          // Normal input placeholder
          else if (seg === '______') {
            addInputField(questionContainer, randomQuestion.input[inputIndex]);
            inputIndex++;
          }

          // Normal text
          else {
            let span = document.createElement('span');
            span.innerHTML = seg;
            questionContainer.appendChild(span);
          }
        });
      }

      // ===== FRACTION HANDLING (UNCHANGED) =====
      else if (part.fraction) {
        const { whole, numerator, denominator } = part.fraction;
        const span = document.createElement('span');
        span.className = 'mixed-fraction';

        let wholeContent = '';

        if (whole !== undefined && whole !== '') {
          if (whole === '______') {
            span.appendChild(createInputElement(randomQuestion.input[inputIndex]));
            inputIndex++;
          } else {
            wholeContent = `<span class="whole">${whole}</span>`;
          }
        } else {
          wholeContent = '<span class="whole">&nbsp;</span>';
        }

        if (numerator === '______') {
          let numInput = createInputElement(randomQuestion.input[inputIndex]);
          span.innerHTML =
            wholeContent +
            `<span class="fraction"><span class="numerator"></span><span class="denominator">${denominator}</span></span>`;
          span.querySelector('.numerator').appendChild(numInput);
          inputIndex++;
        } else if (denominator === '______') {
          let denInput = createInputElement(randomQuestion.input[inputIndex]);
          span.innerHTML =
            wholeContent +
            `<span class="fraction"><span class="numerator">${numerator}</span><span class="denominator"></span></span>`;
          span.querySelector('.denominator').appendChild(denInput);
          inputIndex++;
        } else {
          span.innerHTML =
            wholeContent +
            `<span class="fraction"><span class="numerator">${numerator}</span><span class="denominator">${denominator}</span></span>`;
        }

        questionContainer.appendChild(span);
      }
    });
  }

  // ===== STRING QUESTION (NON-ARRAY) =====
  else {
    let brParts = randomQuestion.question.split('<br>');

    brParts.forEach((brPart, brIdx) => {
      let segments = brPart.split(/(<drop>_____<\/drop>|______)/g);

      segments.forEach(seg => {
        if (!seg) return;

        if (seg === '<drop>_____</drop>') {
          questionContainer.appendChild(createDropdown());
        } else if (seg === '______') {
          addInputField(questionContainer, randomQuestion.input[inputIndex]);
          inputIndex++;
        } else {
          let span = document.createElement('span');
          span.innerHTML = seg;
          questionContainer.appendChild(span);
        }
      });

      if (brIdx < brParts.length - 1) {
        questionContainer.appendChild(document.createElement('br'));
        let lineBreak = document.createElement('div');
        lineBreak.style.flexBasis = '100%';
        lineBreak.style.height = '0';
        questionContainer.appendChild(lineBreak);
      }
    });
  }

  optionsElement.appendChild(questionContainer);

  // ===== RESTORE PREVIOUS ANSWERS =====
  var previouslyEntered = Ansgiven[index];
  if (previouslyEntered && Array.isArray(previouslyEntered)) {
    let inputs = questionContainer.querySelectorAll('.answer-input');
    inputs.forEach((input, idx) => {
      if (previouslyEntered[idx] !== undefined) {
        input.value = previouslyEntered[idx];
      }
    });
  }
}


// Helper function to create and add input fields
function addInputField(container, inputField) {
  let inputElement = createInputElement(inputField);
  container.appendChild(inputElement);
}

// Helper function to create input element
function createInputElement(inputField) {
  let inputElement = document.createElement('input');
  inputElement.type = 'text';
  inputElement.className = 'answer-input';
  // inputElement.placeholder = inputField.operand; 
  inputElement.style.padding = '8px';
  inputElement.style.fontSize = '0.8em';
  inputElement.style.border = '2px solid #ccc';
  inputElement.style.borderRadius = '6px';
  inputElement.style.textAlign = 'center';
  inputElement.style.width = '60px';
  inputElement.style.maxWidth = '60px';

  // Event listener to capture changes
  inputElement.addEventListener('input', function() {
    handleInputAnswerChange();
  });

  return inputElement;
}

function loadOptionQuestion (randomQuestion, optionsElement, index) {
  // Check if any option has an image
  var hasImageOptions = randomQuestion.options.some(option => option.image)
  var hasTextOnlyOptions = randomQuestion.options.every(option => !option.image)

  // Apply layout based on content
  if (hasImageOptions) {
    optionsElement.style.display = 'grid'
    optionsElement.style.gridTemplateColumns = 'repeat(2, 1fr)' // Two columns per row
    optionsElement.style.gap = '1rem' // Space between grid items
    optionsElement.style.justifyContent = 'center'
    optionsElement.classList.remove('text-only')
  } else if (hasTextOnlyOptions) {
    optionsElement.classList.add('text-only')
    optionsElement.classList.remove('input-question')
  }

  var selectedLi = null
  var defaultBackgroundColor = '#699e19'

  // Iterate through the options and display them
  randomQuestion.options.forEach(function (option, idx) {
    var li = document.createElement('li')
    li.classList.add('option-container')
    li.setAttribute('onclick', 'optionContainer()')
    li.onclick = function () {
      // If there is already a selected li, remove its style
      if (selectedLi) {
        selectedLi.style.border = ''
      }

      

      // Update the selectedLi variable to the currently clicked li
      selectedLi = li
    }

    // Create the radio button for the option
    var radioButton = document.createElement('input')
    radioButton.type = 'radio'
    radioButton.name = 'answer'
    radioButton.value = idx
    radioButton.style.display = 'none' // Hide the radio button

    if (option.image) {
      // Create the image element for the option
      var optionWithImage = document.getElementById('options')
      optionWithImage.style.gap = '1rem'
      var optionImage = document.createElement('img')
      optionImage.src = option.image
      optionImage.alt = 'Option Image'
      optionImage.style.width = '90%'
      optionImage.style.maxWidth = '200px'
      optionImage.style.height = 'auto'
      // optionImage.style.borderRadius = "12px";
      optionImage.style.cursor = 'pointer'

      optionImage.onclick = function () {
    radioButton.checked = true

    // Remove border from all images
    optionsElement.querySelectorAll("img").forEach(img => {
        img.style.border = "none";
    });

    // Highlight currently selected image
    optionImage.style.border = "3px solid #007bff";

    handleAnswerChange();
};


      optionImage.onmouseover = function () {
        if (option.sound) {
          playOptionSound(option.sound)
        }
      }

      optionImage.onmouseout = function () {
        if (!radioButton.checked) {
          optionImage.style.border = 'none'
        }
      }

      // Append the image to the list item
      li.appendChild(optionImage)
    } else {
      var selectedButton = null
      var defaultBackgroundColor = '#699e19'

      var optionWithText = document.getElementById('options')
      optionWithText.style.display = 'grid'
      // optionWithText.style.flexDirection = "column";

      var optionTextButton = document.createElement('button')

      optionTextButton.className = 'btnOption'
      // optionTextButton.innerHTML = option.text

      //////////////// for Inserting fraction in options ///////////////
      if (option.fraction) {
        const { whole, numerator, denominator } = option.fraction
        optionTextButton.innerHTML = `
    <span class="mixed-fraction">
      <span class="whole">${whole}</span>
      <span class="fraction">
        <span class="numerator">${numerator}</span>
        <span class="denominator">${denominator}</span>
      </span>
    </span>
  `
      } else {
        optionTextButton.innerHTML = option.text
      }
      // optionTextButton.style.marginBottom = "20px";
      optionTextButton.onclick = function () {
        radioButton.checked = true // Select the corresponding radio button

        // Reset all option buttons
        var allOptionButtons = document.querySelectorAll('.btnOption')
        allOptionButtons.forEach(btn => {
          btn.style.backgroundColor = ''
          btn.style.border = ''
        })

        // Highlight selected button
        optionTextButton.style.backgroundColor = '#e3f2fd'
        optionTextButton.style.border = '2px solid #007bff'
        optionTextButton.style.color = 'black'

        selectedButton = optionTextButton
        handleAnswerChange() // Call the answer change handler
      }

      // Append the text button to the list item
      li.appendChild(optionTextButton)
    }

    // Append the radio button to the list item
    li.appendChild(radioButton)

    // Append the list item to the options container
    optionsElement.appendChild(li)
  })

  // Restore previously selected answer if exists
var previouslySelected = Ansgiven[index];
if (previouslySelected !== null && previouslySelected !== undefined) {
    var previouslySelectedElement = optionsElement.querySelector(
        'input[name="answer"][value="' + previouslySelected + '"]'
    );

    if (previouslySelectedElement) {
        previouslySelectedElement.checked = true;

        var previouslySelectedLi = previouslySelectedElement.closest('li');

        if (previouslySelectedLi) {

            // Highlight TEXT option
            var textButton = previouslySelectedLi.querySelector('.btnOption');
            if (textButton) {
                textButton.style.backgroundColor = '#e3f2fd';
                textButton.style.border = '2px solid #007bff';
                textButton.style.color = 'black';
            }

            // Highlight IMAGE option (THIS WAS MISSING)
            var img = previouslySelectedLi.querySelector("img");
            if (img) {
                img.style.border = "3px solid #007bff";
            }
        }
    }
}

}

function handleInputAnswerChange () {
  // Auto-save the current answer when input changes
  saveCurrentAnswer()
  
  // Show the Submit Answer button and hide the Next button when input is entered
  document.getElementById('subbtn').style.display = 'inline-block'
  document.getElementById('nextbtn').style.display = 'none'
}

function playOptionSound (option) {
  var sound = new Audio(option)
  sound.play()
}

function capitalizeFirstLetter (string) {
  return string.charAt(0).toUpperCase() + string.slice(1)
}

function getOptionLabel (option) {
  if (option.endsWith && option.endsWith('.mp3')) {
    var label = option.split('/').pop().replace('.mp3', '')
    return capitalizeFirstLetter(label)
  }
  return option.text || option
}

function handleAnswerChange () {
  // Auto-save the current answer when option is selected
  saveCurrentAnswer()
  
  // Show the Submit Answer button and hide the Next button when an answer is selected
  document.getElementById('subbtn').style.display = 'inline-block'
  document.getElementById('nextbtn').style.display = 'none'
}

function newques () {
  // Save the answer for the current question
  saveCurrentAnswer()
  
  // Save current question index
  saveToLocalStorage('currentQuestionIndex', i + 1)

  if (i === count - 1) {
    document.getElementById('questiondiv').style.textAlign = 'center'

    // Display results
    displayResults()

    // Hide buttonContainer
    document.getElementById('buttonContainer').style.display = 'none'
    
    // Clear the current question index when quiz is completed
    saveToLocalStorage('currentQuestionIndex', null)
  } else {
    // Move to the next question
    i++
    loadQuestion(i)
    document.getElementById('result').innerHTML = ''
    document.getElementById('subbtn').style.display = 'inline-block'
    document.getElementById('nextbtn').style.display = 'none'

    // Update button visibility and styles
    updateButtonVisibility()
    updateButtonStyles()
  }
}

// Save the answer for the current question
function saveCurrentAnswer () {
  var currentQuestion = questions[i]

  if (currentQuestion.input && Array.isArray(currentQuestion.input)) {
  var inputs = document.querySelectorAll(
    '.answer-input:not(.carry-input)'
  )

  var inputAnswers = []
  var hasAnswer = false

  inputs.forEach(input => {
    var value = input.value.trim()
    inputAnswers.push(value)
    if (value !== '') hasAnswer = true
  })

  Ansgiven[i] = hasAnswer ? inputAnswers : null
}
 else {
    // Handle regular option-based questions
    var selectedAnswer = document.querySelector('input[name="answer"]:checked')
    if (selectedAnswer) {
      Ansgiven[i] = parseInt(selectedAnswer.value) // Store answer as an index
    } else {
      Ansgiven[i] = null // Mark as not answered
    }
  }

  console.log('score', score)
  // Always save to localStorage immediately after updating Ansgiven
  saveToLocalStorage('Ansgiven', Ansgiven)
  console.log('Saved answers to localStorage:', Ansgiven)
}

// Add this helper function at the top of your file, after the existing helper functions
// Replace the existing formatFractionForDisplay function with this updated version
function formatFractionForDisplay(option) {
  if (option && option.fraction) {
    const { whole, numerator, denominator } = option.fraction;
    
    // Create HTML structure for visual fraction display
    let fractionHTML = '<span class="display-fraction">';
    
    if (whole !== undefined && whole !== '' && whole !== null) {
      // Mixed fraction: whole number + fraction
      fractionHTML += `
        <span class="whole-part">${whole}</span>
        <span class="fraction-part">
          <span class="numerator">${numerator}</span>
         
          <span class="denominator">${denominator}</span>
        </span>
      `;
    } else {
      // Simple fraction only
      fractionHTML += `
        <span class="fraction-part">
          <span class="numerator">${numerator}</span>

          <span class="denominator">${denominator}</span>
        </span>
      `;
    }
    
    fractionHTML += '</span>';
    return fractionHTML;
  }
  return option.text || option;
}




function displayResults() {
  window.location.href = './graph.html'

  // ================= HELPER: CHECK DECIMAL ANSWER =================
  function checkDecimalAnswer(userAnswers, correctAnswers) {
    const userDecimal = parseFloat(userAnswers.filter(v => v !== '').join('.'))
    const correctDecimal = parseFloat(correctAnswers.join('.'))
    return !isNaN(userDecimal) && !isNaN(correctDecimal) && userDecimal === correctDecimal
  }

  // ================= CALCULATE SCORE =================
  score = Ansgiven.reduce((total, answer, index) => {
    var currentQuestion = questions[index]
    var isCorrect = false

    if (currentQuestion.input && Array.isArray(currentQuestion.input)) {
      if (answer && Array.isArray(answer) && Array.isArray(currentQuestion.answer)) {

        if (currentQuestion.isDecimal) {
          isCorrect = checkDecimalAnswer(answer, currentQuestion.answer)

        } else if (currentQuestion.orderNotImportant) {
          const userAns = answer.map(a => a.toLowerCase().trim()).filter(a => a !== '')
          const correctAns = currentQuestion.answer.map(a => a.toLowerCase().trim())
          isCorrect = userAns.length === correctAns.length && correctAns.every(val => userAns.includes(val))

        } else {
          isCorrect = currentQuestion.answer.every((correctAnswer, idx) => {
            return answer[idx] && answer[idx].toLowerCase().trim() === correctAnswer.toLowerCase().trim()
          })
        }
      }
    } else {
      // Option-based questions
      isCorrect = answer === currentQuestion.answer
    }

    return isCorrect ? total + 1 : total
  }, 0)

  // ================= SAVE SCORE =================
  saveToLocalStorage(topicName + '_score', score)
  saveToLocalStorage(topicName + '_completed', 'true')

  var questionsPerPage = 5
  var numberOfPages = Math.ceil(questions.length / questionsPerPage)
  var questionContent = ''

  // ================= BUILD RESULT PAGES =================
  for (var page = 0; page < numberOfPages; page++) {
    var start = page * questionsPerPage
    var end = Math.min(start + questionsPerPage, questions.length)

    var pageDiv =
      "<div class='question-page' style='display:" +
      (page === 0 ? 'block' : 'none') +
      ";'><h2>Page " +
      (page + 1) +
      '</h2>'

    for (var j = start; j < end; j++) {
      var quesgroup = questions[j]

      // Question text
      var questionDisplay = Array.isArray(quesgroup.question)
        ? quesgroup.question
            .map(part =>
              typeof part === 'string'
                ? part
                : part.fraction
                ? formatFractionForDisplay(part)
                : ''
            )
            .join('')
        : quesgroup.question

      var ansContent = ''
      var givenContent = ''

      // ================= INPUT QUESTIONS =================
      if (quesgroup.input && Array.isArray(quesgroup.input)) {
        var correctAnswers = quesgroup.answer || []
        ansContent = correctAnswers.join(quesgroup.isDecimal ? '.' : ', ')

        var givenAnswers = Ansgiven[j]

        if (givenAnswers && Array.isArray(givenAnswers)) {
          let isCorrect = false

          if (quesgroup.isDecimal) {
            isCorrect = checkDecimalAnswer(givenAnswers, correctAnswers)

          } else if (quesgroup.orderNotImportant) {
            const userAns = givenAnswers.map(a => a.toLowerCase().trim()).filter(a => a !== '')
            const correctAns = correctAnswers.map(a => a.toLowerCase().trim())
            isCorrect = userAns.length === correctAns.length && correctAns.every(val => userAns.includes(val))

          } else {
            isCorrect = correctAnswers.every((correctAnswer, idx) => {
              return (
                givenAnswers[idx] &&
                givenAnswers[idx].toLowerCase().trim() === correctAnswer.toLowerCase().trim()
              )
            })
          }

          givenContent =
            "<span style='color:" +
            (isCorrect ? 'inherit' : 'red') +
            ";'>" +
            (quesgroup.isDecimal ? givenAnswers.filter(v => v !== '').join('.') : givenAnswers.join(', ')) +
            '</span>'

        } else {
          givenContent = "<span style='color:red'>Not Answered</span>"
        }
      }

      // ================= OPTION QUESTIONS =================
      else {
        var ans = quesgroup.options[quesgroup.answer]
        var givenAnswer =
          Ansgiven[j] !== undefined
            ? quesgroup.options[Ansgiven[j]]
            : null

        ansContent = ans.image
          ? "<img src='" + ans.image + "' style='width:120px;'>"
          : ans.fraction
          ? formatFractionForDisplay(ans)
          : getOptionLabel(ans)

        if (givenAnswer) {
          var isCorrect = Ansgiven[j] === quesgroup.answer
          givenContent =
            "<span style='color:" +
            (isCorrect ? 'inherit' : 'red') +
            ";'>" +
            (givenAnswer.image
              ? "<img src='" + givenAnswer.image + "' style='width:120px;'>"
              : givenAnswer.fraction
              ? formatFractionForDisplay(givenAnswer)
              : getOptionLabel(givenAnswer)) +
            '</span>'
        } else {
          givenContent = "<span style='color:red'>Not Answered</span>"
        }
      }

      // Show question image if it exists
      const questionImageHTML = quesgroup.image
        ? `<br><img src='${quesgroup.image}' style='max-width:200px; max-height:150px; object-fit:contain; border-radius:6px; margin:6px 0;'>`
        : ''

      pageDiv +=
        'Q.' +
        (j + 1) +
        ' ' +
        questionDisplay +
        questionImageHTML +
        '<br>Correct Answer: ' +
        ansContent +
        '<br>Answer Given: ' +
        givenContent +
        '<br><br>'
    }

    pageDiv += '</div>'
    questionContent += pageDiv
  }

  // ================= SAVE RESULT CONTENT =================
  saveToLocalStorage(topicName + '_question_content', questionContent)

  // ================= CLEANUP =================
  document.getElementById('picdiv').style.display = 'none'
  document.getElementById('questiondiv').style.display = 'none'

  confetti({
    particleCount: 200,
    spread: 70,
    origin: { y: 0.6 }
  })

  new Audio('./assests/sounds/well-done.mp3').play()
}


function showPage (page) {
  var pages = document.querySelectorAll('.question-page')
  pages.forEach((p, index) => {
    p.style.display = index === page ? 'block' : 'none'
  })
}

function checkAnswer () {
  submitSound.play()
  saveCurrentAnswer()
  
  // Save current question index
  saveToLocalStorage('currentQuestionIndex', i)
  
  document.getElementById('subbtn').style.display = 'none'
  document.getElementById('nextbtn').style.display = 'inline-block'

  // Update button styles after submitting answer
  updateButtonStyles()
}

function abc (x) {
  // Save the current answer before changing questions
  saveCurrentAnswer()
  i = x - 1
  
  // Save current question index
  saveToLocalStorage('currentQuestionIndex', i)
  
  loadQuestion(i)
  document.getElementById('result').innerHTML = ''
  document.getElementById('subbtn').style.display = 'inline-block'
  document.getElementById('nextbtn').style.display = 'none'

  // Update button styles and visibility
  updateButtonStyles()
}

function updateButtonVisibility () {
  var currentQuestion = questions[i]
  var hasAnswer = false

  if (currentQuestion.input && Array.isArray(currentQuestion.input)) {
    // Check if any input field has content
    var inputs = document.querySelectorAll(
  '.answer-input:not(.carry-input)'
)

    inputs.forEach(function (input) {
      if (input.value.trim() !== '') {
        hasAnswer = true
      }
    })
  } else {
    // Check for selected radio button
    var selectedAnswer = document.querySelector('input[name="answer"]:checked')
    hasAnswer = selectedAnswer !== null
  }

  if (hasAnswer) {
    document.getElementById('subbtn').style.display = 'inline-block'
    document.getElementById('nextbtn').style.display = 'none'
  } else {
    document.getElementById('subbtn').style.display = 'none'
    document.getElementById('nextbtn').style.display = 'none'
  }
}

function updateButtonStyles () {
  var buttonContainer = document.getElementById('buttonContainer')

  if (buttonContainer) {
    var buttons = buttonContainer.getElementsByTagName('button')

    // Remove all styling classes from buttons
    for (var j = 0; j < buttons.length; j++) {
      buttons[j].classList.remove(
        'answered-btn',
        'current-btn',
        'unanswered-btn'
      )
    }

    // Apply styles based on question status
    for (var j = 0; j < buttons.length; j++) {
      var hasValidAnswer = false
      var answer = Ansgiven[j]

      if (Array.isArray(answer)) {
        // For input type questions, check if any input has content
        hasValidAnswer = answer.some(val => val && val.trim() !== '')
      } else {
        // For option type questions
        hasValidAnswer = answer !== null && answer !== undefined
      }

      if (j === i) {
        // Current question - simple/default styling (no special class)
        // Just keep the default btnButton styling
      } else if (hasValidAnswer) {
        // Submitted questions - green
        buttons[j].classList.add('answered-btn')
      } else {
        // Not submitted questions - yellow
        buttons[j].classList.add('unanswered-btn')
      }
    }
  } else {
    console.error('Button container not found')
  }
}

function updateButtonText () {
  var nextButton = document.getElementById('nextbtn')
  if (i === count - 1) {
    nextButton.innerHTML = 'FINISH TEST'
    nextButton.onclick = function () {
      newques() // Calls newques which will hide buttonContainer
    }
  } else {
    nextButton.innerHTML = 'Next'
  }
}
