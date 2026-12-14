// *****************************
// Image Subject Detection Application
// Omar Haye
// November 29, 2026
// Demo from PROG 102 Code
// *****************************

// ============================
// Load the AI Model
// ============================

let model = null;
let currentObjectUrl = null;

async function loadModel() {
  const result = document.getElementById("result");
  result.textContent = "Loading model...";

  model = await mobilenet.load();

  result.textContent = "Model ready! Choose an image.";
}

// Load the model when the page opens
window.addEventListener("DOMContentLoaded", loadModel);


// ============================
// Analyze an Image
// ============================

async function analyzeImage() {
  const img = document.getElementById("preview");
  const result = document.getElementById("result");
  const retryBtn = document.getElementById("retryBtn");

  // Check if the model is ready
  if (!model) {
    result.textContent = "Please wait. Model is loading...";
    return;
  }

  // Check if an image was selected
  if (!img.src) {
    result.textContent = "Please choose an image first.";
    return;
  }

  result.textContent = "Analyzing image...";

  // Ask the AI model to recognize the image (top 3 predictions)
  const predictions = await model.classify(img, 3);

  if (predictions.length > 0) {
    const top = predictions[0];
    const topConfidence = (top.probability * 100).toFixed(1);

    const listItems = predictions
      .map((pred, index) => {
        const confidence = (pred.probability * 100).toFixed(1);
        return `<li><strong>#${index + 1}</strong> ${pred.className} — <span>${confidence}%</span></li>`;
      })
      .join("");

    result.innerHTML = `
      <div class="top-prediction">
        Top Prediction: ${top.className} (${topConfidence}%)
      </div>
      <ol class="predictions-list">
        ${listItems}
      </ol>
    `;
  } else {
    result.textContent = "Could not recognize the image.";
  }

  retryBtn.style.display = "inline-block";
}


// ============================
// Display Selected Image
// ============================

function loadImage(file) {
  const img = document.getElementById("preview");
  const dropzone = document.getElementById("dropzone");

  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
  }

  currentObjectUrl = URL.createObjectURL(file);
  img.src = currentObjectUrl;
  img.style.display = "block";
  dropzone.style.display = "none";

  // Analyze the image after it loads
  img.onload = analyzeImage;
}


// ============================
// Reset / Retry
// ============================

const retryBtn = document.getElementById("retryBtn");
const fileInput = document.getElementById("imageInput");
const dropzone = document.getElementById("dropzone");

retryBtn.addEventListener("click", function () {
  const img = document.getElementById("preview");
  const result = document.getElementById("result");

  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }

  img.removeAttribute("src");
  img.style.display = "none";
  fileInput.value = "";
  dropzone.style.display = "flex";
  retryBtn.style.display = "none";

  result.textContent = model
    ? "Model ready! Choose an image."
    : "Loading model...";
});


// ============================
// Select an Image
// ============================

fileInput.addEventListener("change", function () {
  const file = fileInput.files[0];

  if (file) {
    loadImage(file);
  }
});


// ============================
// Drag and Drop an Image
// ============================

// Open the file selector when clicked
dropzone.addEventListener("click", function () {
  fileInput.click();
});

// Highlight dropzone when dragging over
dropzone.addEventListener("dragover", function (event) {
  event.preventDefault();
  dropzone.classList.add("hover");
});

dropzone.addEventListener("dragleave", function () {
  dropzone.classList.remove("hover");
});

// Load the image when it is dropped
dropzone.addEventListener("drop", function (event) {
  event.preventDefault();
  dropzone.classList.remove("hover");

  const file = event.dataTransfer.files[0];

  if (file) {
    loadImage(file);
  }
});