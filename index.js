// This code will execute on https://en.wikipedia.org/wiki/Paris.
// Add a read aloud button to the right of the page title

(function() {
  // Create the read aloud button
  const button = document.createElement('button');
  button.textContent = '🔊 Read Aloud';
  button.style.marginLeft = '10px';
  button.style.padding = '5px 10px';
  button.style.cursor = 'pointer';

  // Create the sticky stop button
  const stopButton = document.createElement('button');
  stopButton.textContent = '⏹️';
  stopButton.style.position = 'fixed';
  stopButton.style.bottom = '20px';
  stopButton.style.right = '20px';
  stopButton.style.padding = '10px';
  stopButton.style.borderRadius = '50%';
  stopButton.style.backgroundColor = '#ff4444';
  stopButton.style.color = 'white';
  stopButton.style.border = 'none';
  stopButton.style.cursor = 'pointer';
  stopButton.style.fontSize = '16px';
  stopButton.style.zIndex = '1000';
  stopButton.style.display = 'none'; // Hidden by default
  stopButton.title = 'Stop reading aloud';

  // Create voice selection dropdown
  const voiceSelect = document.createElement('select');
  voiceSelect.style.position = 'fixed';
  voiceSelect.style.bottom = '20px';
  voiceSelect.style.right = '120px'; // Position to the left of stop button
  voiceSelect.style.padding = '8px';
  voiceSelect.style.borderRadius = '4px';
  voiceSelect.style.border = '1px solid #ccc';
  voiceSelect.style.backgroundColor = 'white';
  voiceSelect.style.cursor = 'pointer';
  voiceSelect.style.zIndex = '1000';
  voiceSelect.style.display = 'none'; // Hidden by default
  voiceSelect.title = 'Select voice';

  // Create next paragraph button
  const nextButton = document.createElement('button');
  nextButton.textContent = '⏭️';
  nextButton.style.position = 'fixed';
  nextButton.style.bottom = '20px';
  nextButton.style.right = '70px'; // Position to the left of voice dropdown
  nextButton.style.padding = '10px';
  nextButton.style.borderRadius = '50%';
  nextButton.style.backgroundColor = '#4CAF50';
  nextButton.style.color = 'white';
  nextButton.style.border = 'none';
  nextButton.style.cursor = 'pointer';
  nextButton.style.fontSize = '16px';
  nextButton.style.zIndex = '1000';
  nextButton.style.display = 'none'; // Hidden by default
  nextButton.title = 'Skip to next paragraph';

  // Add stop button to the page
  document.body.appendChild(stopButton);
  document.body.appendChild(voiceSelect);
  document.body.appendChild(nextButton);

  // Function to populate voice dropdown
  const populateVoices = () => {
    const voices = speechSynthesis.getVoices();
    voiceSelect.innerHTML = ''; // Clear existing options
    
    // Filter to only English voices
    const englishVoices = voices.filter(voice => voice.lang.startsWith('en'));
    
    englishVoices.forEach((voice, index) => {
      const option = document.createElement('option');
      option.value = voices.indexOf(voice); // Use original index from full voices array
      option.textContent = `${voice.name} (${voice.lang})`;
      voiceSelect.appendChild(option);
    });
    
    // Set default to "Google UK English Female" if available, otherwise first English voice
    const googleUKFemale = englishVoices.find(voice => 
      voice.name.toLowerCase().includes('google') && 
      voice.name.toLowerCase().includes('uk') && 
      voice.name.toLowerCase().includes('female')
    );
    
    if (googleUKFemale) {
      voiceSelect.value = voices.indexOf(googleUKFemale);
    } else if (englishVoices.length > 0) {
      voiceSelect.value = voices.indexOf(englishVoices[0]);
    }
  };

  // Populate voices when they become available
  if (speechSynthesis.getVoices().length > 0) {
    populateVoices();
  } else {
    speechSynthesis.onvoiceschanged = populateVoices;
  }

  // Stop reading when page is refreshed or unloaded
  window.addEventListener('beforeunload', function() {
    window.speechSynthesis.cancel();
  });

  // Find the page title (h1 element)
  const pageTitle = document.querySelector('h1');
  if (pageTitle) {
    // Insert button to the right of the title
    pageTitle.parentNode.insertBefore(button, pageTitle.nextSibling);

    // Add click handler for read aloud functionality
    button.addEventListener('click', function() {
      if (!('speechSynthesis' in window)) {
        alert('Speech synthesis not supported in this browser');
        return;
      }

      // Get all paragraph elements
      const paragraphs = Array.from(document.querySelectorAll('p'));
      
      if (paragraphs.length === 0) {
        alert('No paragraphs found on this page');
        return;
      }

      let currentParagraphIndex = 0;
      let currentHighlight = null;

      const stopReading = () => {
        window.speechSynthesis.cancel();
        button.textContent = '🔊 Read Aloud';
        button.style.backgroundColor = '';
        stopButton.style.display = 'none';
        voiceSelect.style.display = 'none';
        nextButton.style.display = 'none';
        if (currentHighlight) {
          currentHighlight.style.backgroundColor = '';
        }
        currentParagraphIndex = 0;
      };

      // Add stop button click handler
      stopButton.addEventListener('click', stopReading);

      // Add next button click handler
      nextButton.addEventListener('click', function() {
        // Stop current speech
        window.speechSynthesis.cancel();
        
        // Skip to next paragraph
        currentParagraphIndex++;
        
        // Start reading next paragraph (or finish if at end)
        setTimeout(() => {
          readNextParagraph();
        }, 100);
      });

      // Add voice change handler - restart current paragraph with new voice
      voiceSelect.addEventListener('change', function() {
        // Stop current speech
        window.speechSynthesis.cancel();
        
        // Restart reading the current paragraph with new voice
        setTimeout(() => {
          readNextParagraph();
        }, 100); // Small delay to ensure speech is fully cancelled
      });

      const readNextParagraph = () => {
        if (currentParagraphIndex >= paragraphs.length) {
          // All paragraphs finished
          button.textContent = '🔊 Read Aloud';
          button.style.backgroundColor = '';
          stopButton.style.display = 'none';
          voiceSelect.style.display = 'none';
          nextButton.style.display = 'none';
          if (currentHighlight) {
            currentHighlight.style.backgroundColor = '';
          }
          return;
        }

        const paragraph = paragraphs[currentParagraphIndex];
        
        // Remove previous highlight
        if (currentHighlight) {
          currentHighlight.style.backgroundColor = '';
        }
        
        // Highlight current paragraph
        paragraph.style.backgroundColor = '#FFFF00';
        paragraph.style.transition = 'background-color 0.3s ease';
        currentHighlight = paragraph;
        
        // Scroll to the paragraph
        paragraph.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Get paragraph text
        const text = paragraph.innerText;
        
        // Create and speak utterance
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        // Set selected voice
        const voices = speechSynthesis.getVoices();
        const selectedVoiceIndex = parseInt(voiceSelect.value);
        if (voices[selectedVoiceIndex]) {
          utterance.voice = voices[selectedVoiceIndex];
        }
        
        button.textContent = '⏸ Stop';
        button.style.backgroundColor = '#e0e0e0';
        stopButton.style.display = 'block';
        voiceSelect.style.display = 'block';
        nextButton.style.display = 'block';
        
        utterance.onend = function() {
          currentParagraphIndex++;
          readNextParagraph();
        };
        
        window.speechSynthesis.speak(utterance);
      };

      // Reset and start from first paragraph
      currentParagraphIndex = 0;
      readNextParagraph();
    });
  }
})();
