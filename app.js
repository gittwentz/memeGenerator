/*
  ============================
  MEME GENERATOR - app.js
  ============================

  Goal:
  - Take user input from a form (top text, bottom text, image URL)
  - Create a "meme" element and add it to the page
  - Allow multiple memes
  - Allow deleting any meme
  - Clear the form after submit
  - Validate form fields (don't submit if missing/invalid)

  NOTE: This is "vanilla JS" (no frameworks, no libraries).
*/

/* 
  1) GRAB ELEMENTS FROM THE PAGE
  --------------------------------
  We grab references to HTML elements so we can use them in JS.
*/
const form = document.querySelector("#meme-form");
const memeList = document.querySelector("#meme-list");

const topTextInput = document.querySelector("#top-text");
const bottomTextInput = document.querySelector("#bottom-text");
const imageUrlInput = document.querySelector("#image-url");

const topTextError = document.querySelector("#top-text-error");
const bottomTextError = document.querySelector("#bottom-text-error");
const imageUrlError = document.querySelector("#image-url-error");

const formHint = document.querySelector("#form-hint");

/*
  2) HELPER FUNCTIONS
  --------------------------------
  These functions keep code tidy and reusable.
*/

/**
 * Clear all error messages on the page.
 * This is helpful so old errors don't hang around after the user fixes something.
 */
function clearErrors() {
  topTextError.textContent = "";
  bottomTextError.textContent = "";
  imageUrlError.textContent = "";
  formHint.textContent = "";
}

/**
 * Very basic "is this a valid URL?" check.
 * - The <input type="url"> already helps, but we also validate in JS.
 * - We use the URL constructor: if it throws an error, it's not a valid URL.
 */
function isValidUrl(urlString) {
  try {
    new URL(urlString);
    return true;
  } catch (err) {
    return false;
  }
}

/**
 * Trim a string:
 * - removes extra spaces at the beginning and end
 * - helps treat "   " as empty
 */
function trimmedValue(inputElement) {
  return inputElement.value.trim();
}

/**
 * Reset the form fields to blank after a successful submission.
 */
function clearForm() {
  form.reset(); // built-in form function clears fields
}

/*
  3) VALIDATION FUNCTION
  --------------------------------
  We check:
  - Top text is not empty
  - Bottom text is not empty
  - Image URL is not empty AND looks like a URL

  Return:
  - true if valid
  - false if not valid
*/
function validateForm() {
  clearErrors();

  const topText = trimmedValue(topTextInput);
  const bottomText = trimmedValue(bottomTextInput);
  const imageUrl = trimmedValue(imageUrlInput);

  let isValid = true;

  // Check top text
  if (!topText) {
    topTextError.textContent = "Please enter top text.";
    isValid = false;
  }

  // Check bottom text
  if (!bottomText) {
    bottomTextError.textContent = "Please enter bottom text.";
    isValid = false;
  }

  // Check image URL
  if (!imageUrl) {
    imageUrlError.textContent = "Please enter an image URL.";
    isValid = false;
  } else if (!isValidUrl(imageUrl)) {
    imageUrlError.textContent = "That doesn't look like a valid URL.";
    isValid = false;
  }

  // Optional: If anything is invalid, show a helpful hint message
  if (!isValid) {
    formHint.textContent = "Fix the highlighted fields, then try again.";
  }

  return isValid;
}

/*
  4) CREATE MEME ELEMENT
  --------------------------------
  This builds a DOM structure like:

  <div class="meme">
    <img src="...">
    <div class="meme-text top">TOP TEXT</div>
    <div class="meme-text bottom">BOTTOM TEXT</div>
    <button class="delete-btn">Delete</button>
  </div>

  Then we return that <div class="meme"> so we can append it to the page.
*/
function createMemeElement({ topText, bottomText, imageUrl }) {
  // Create the main container for one meme
  const meme = document.createElement("div");
  meme.classList.add("meme");

  // Create the image element
  const img = document.createElement("img");
  img.src = imageUrl;

  // If the image fails to load, we can handle that
  // (For example: broken URL, blocked hotlink, etc.)
  img.addEventListener("error", () => {
    // Replace broken image with a friendly message
    // (We keep it simple and still allow deleting.)
    img.remove();

    const broken = document.createElement("div");
    broken.style.padding = "18px";
    broken.style.textAlign = "center";
    broken.style.color = "#ffb3b3";
    broken.textContent = "Image failed to load. Try a different URL.";

    meme.insertBefore(broken, meme.firstChild);
  });

  // Create top text overlay
  const top = document.createElement("div");
  top.classList.add("meme-text", "top");
  top.textContent = topText;

  // Create bottom text overlay
  const bottom = document.createElement("div");
  bottom.classList.add("meme-text", "bottom");
  bottom.textContent = bottomText;

  // Create delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button"; // IMPORTANT: not "submit"
  deleteBtn.classList.add("delete-btn");
  deleteBtn.textContent = "Delete";

  /*
    Clicking delete should remove THIS meme from the page.
    We can do that by calling meme.remove().
  */
  deleteBtn.addEventListener("click", () => {
    meme.remove();
  });

  // Put everything together inside the meme container
  meme.appendChild(img);
  meme.appendChild(top);
  meme.appendChild(bottom);
  meme.appendChild(deleteBtn);

  return meme;
}

/*
  5) FORM SUBMISSION HANDLER
  --------------------------------
  When user clicks Create Meme:
  - prevent page refresh
  - validate
  - create meme
  - append meme to memeList
  - clear form fields
*/
form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the form from reloading the page

  // If form inputs are not valid, stop here
  if (!validateForm()) return;

  // Gather clean (trimmed) values
  const topText = trimmedValue(topTextInput);
  const bottomText = trimmedValue(bottomTextInput);
  const imageUrl = trimmedValue(imageUrlInput);

  // Create meme DOM element
  const memeElement = createMemeElement({ topText, bottomText, imageUrl });

  // Add the new meme to the page (supports multiple memes!)
  memeList.prepend(memeElement); // prepend puts newest at the top

  // Clear input fields after successful submission
  clearForm();

  // Friendly success message
  formHint.textContent = "Meme created! Add another one 😄";
});
