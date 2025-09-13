const playlist = document.getElementById('playlist');
const tracks = playlist.getElementsByTagName('li');
const voiceBtn = document.getElementById('voiceBtn');
const status = document.getElementById('status');

let player;
let current = 0;

// Crear reproductor de YouTube
function onYouTubeIframeAPIReady() {
  player = new YT.Player('youtube-player', {
    height: '200',
    width: '100%',
    videoId: tracks[current].dataset.videoId,
    events: {
      'onReady': onPlayerReady,
      'onStateChange': onPlayerStateChange
    }
  });
}

function onPlayerReady(event) {
  status.textContent = `Reproduciendo: ${tracks[current].textContent}`;
}

// Pasar automáticamente a la siguiente canción
function onPlayerStateChange(event) {
  if (event.data === YT.PlayerState.ENDED) {
    let next = (current + 1) % tracks.length;
    playTrack(next);
  }
}

// Reproducir canción por índice
function playTrack(index) {
  for (let i = 0; i < tracks.length; i++) {
    tracks[i].classList.remove('active');
    tracks[i].setAttribute('aria-selected', 'false');
  }
  tracks[index].classList.add('active');
  tracks[index].setAttribute('aria-selected', 'true');
  current = index;
  player.loadVideoById(tracks[index].dataset.videoId);
  status.textContent = `Reproduciendo: ${tracks[index].textContent}`;
}

// Click en playlist
for (let i = 0; i < tracks.length; i++) {
  tracks[i].addEventListener('click', () => playTrack(i));
}

// Reconocimiento de voz
voiceBtn.addEventListener('click', () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Tu navegador no soporta reconocimiento de voz.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'es-ES';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  status.textContent = "Escuchando... decí el nombre de la canción";
  recognition.start();

  recognition.onresult = (event) => {
    const spokenText = event.results[0][0].transcript.toLowerCase();
    console.log("Dijiste:", spokenText);

    let found = false;
    for (let i = 0; i < tracks.length; i++) {
      if (tracks[i].textContent.toLowerCase().includes(spokenText)) {
        playTrack(i);
        found = true;
        break;
      }
    }
    if (!found) {
      status.textContent = `No encontré ninguna canción llamada "${spokenText}"`;
    }
  };

  recognition.onerror = (event) => {
    console.error("Error de voz:", event.error);
    status.textContent = `Error: ${event.error}`;
  };

  recognition.onend = () => {
    if (!player) status.textContent = "Listo para escuchar otra canción";
  };
});
