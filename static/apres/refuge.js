// Menu
const menuButton = document.querySelector('.menu-bouton');
const menu = document.querySelector('#menu');

function toggleMenu() {
	menu.hidden = !menu.hidden;
	menuButton.setAttribute('aria-expanded', String(!menu.hidden));
}

menuButton.addEventListener('click', toggleMenu);
toggleMenu();

// Braises
const embers = document.querySelector('.braises');
const embersButton = document.querySelector('.braises-bouton');

function toggleEmbers() {
	const stopped = embers.classList.toggle('arret');
	embersButton.textContent = stopped ? 'Relancer les braises' : 'Arrêter les braises';
}

embersButton?.addEventListener('click', toggleEmbers);
if (embers && matchMedia('(prefers-reduced-motion: reduce)').matches) toggleEmbers();

// Carrousel
const slides = [...document.querySelectorAll('.diapo')];

if (slides.length > 0) {
	let current = 0;
	let timer = null;

	const show = (index) => {
		current = index % slides.length;
		slides.forEach((slide, position) => (slide.hidden = position !== current));
	};
	const start = () => (timer = setInterval(() => show(current + 1), 4000));

	document.querySelector('.carrousel-suivant').addEventListener('click', () => show(current + 1));

	const pauseButton = document.querySelector('.carrousel-pause');
	pauseButton.addEventListener('click', () => {
		if (timer) {
			clearInterval(timer);
			timer = null;
		} else {
			start();
		}
		pauseButton.textContent = timer ? 'Arrêter le défilement' : 'Relancer le défilement';
	});

	show(0);
	start();
}

// Avertissement
const warning = document.querySelector('#avertissement');

document.querySelector('#ouvrir-avertissement')?.addEventListener('click', () => warning.showModal());
document.querySelector('#fermer-avertissement')?.addEventListener('click', () => warning.close());

// Raccourci
const destination = document.querySelector('#destination');

function openDestination() {
	location.href = destination.value;
}

document.querySelector('#continuer')?.addEventListener('click', openDestination);

// Formulaire
const form = document.querySelector('#adoption');

const fields = [
	{ id: 'nom', name: 'Nom et prénom', format: /\S/, help: 'Exemple : Camille Braise' },
	{ id: 'email', name: 'E-mail', format: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, help: 'Exemple : camille@exemple.fr' },
	{ id: 'telephone', name: 'Téléphone', format: /^\s*(\+33|0)([\s.-]*\d){9}\s*$/, help: 'Exemple : 01 99 00 12 34' },
	{ id: 'visite', name: 'Date de visite', format: /^\d{2}\/\d{2}\/\d{4}$/, help: 'Exemple : 14/03/2030' },
	{ id: 'robot', name: 'Question anti-robot', format: /^\s*3\s*$/, help: 'Comptez sur vos doigts, puis écrivez le total. Exemple de format : 5' },
	{ id: 'confirmation', name: 'Confirmation', help: "Cochez la case pour confirmer l'adoption" },
];

function isValid({ id, format }) {
	const input = document.getElementById(id);
	return input.type === 'checkbox' ? input.checked : format.test(input.value);
}

function showError(field, message) {
	const input = document.getElementById(field.id);
	const error = document.createElement('span');
	error.id = `erreur-${field.id}`;
	error.className = 'erreur';
	error.textContent = message;
	input.parentElement.append(error);
	input.setAttribute('aria-invalid', 'true');
	input.setAttribute('aria-describedby', error.id);
}

function clearErrors() {
	document.querySelectorAll('.erreur').forEach((error) => error.remove());
	for (const { id } of fields) {
		document.getElementById(id).removeAttribute('aria-invalid');
		document.getElementById(id).removeAttribute('aria-describedby');
	}
}

form?.addEventListener('submit', (event) => {
	event.preventDefault();
	clearErrors();

	const invalid = fields.filter((field) => !isValid(field));
	for (const field of invalid) {
		const input = document.getElementById(field.id);
		const missing = input.type === 'checkbox' || input.value.trim() === '';
		showError(field, `${field.name} : ${missing ? 'réponse obligatoire' : 'réponse incorrecte'}. ${field.help}`);
	}

	document.querySelector('#erreurs').textContent = invalid.length
		? `Demande non envoyée. À corriger : ${invalid.map((field) => field.name).join(', ')}.`
		: '';
	document.querySelector('#succes').textContent = invalid.length
		? ''
		: 'Demande prise en compte, pour de faux. Gérard prépare sa valise.';
});

// Carte des enclos
const ENCLOSURES = [
	{ name: 'Enclos nord', temperature: 38 },
	{ name: 'Enclos sud', temperature: 61 },
	{ name: 'Bains de lave', temperature: 900 },
];
const map = document.querySelector('#carte');

function drawMap(chosen) {
	const context = map.getContext('2d');
	context.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
	context.textAlign = 'center';
	ENCLOSURES.forEach(({ name, temperature }, index) => {
		context.fillStyle = index === chosen ? '#8f3205' : '#f6e3cb';
		context.fillRect(index * 200 + 5, 5, 190, 150);
		context.fillStyle = index === chosen ? '#fff' : '#2b1d14';
		context.fillText(name, index * 200 + 100, 70);
		if (index === chosen) context.fillText(`${temperature} degrés`, index * 200 + 100, 105);
	});
}

function showTemperature(index) {
	drawMap(index);
	document.querySelector('#temperature').textContent = `${ENCLOSURES[index].name} : ${ENCLOSURES[index].temperature} degrés.`;
}

if (map) {
	drawMap();
	map.addEventListener('click', (event) => showTemperature(Math.min(2, Math.floor((event.offsetX / map.clientWidth) * 3))));
	document.querySelectorAll('[data-enclos]').forEach((button) => button.addEventListener('click', () => showTemperature(Number(button.dataset.enclos))));
}

// Arbre de famille
const family = document.querySelector('#famille')?.getContext('2d');

if (family) {
	family.fillStyle = '#f6e3cb';
	family.fillRect(0, 0, 600, 200);
	family.fillStyle = '#2b1d14';
	family.strokeStyle = '#2b1d14';
	family.lineWidth = 3;
	family.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
	family.textAlign = 'center';
	family.fillText('Marguerite', 300, 35);
	family.fillText('Josiane', 180, 110);
	family.fillText('Raoul', 420, 110);
	family.fillText('Berthe', 180, 185);
	for (const [fromX, fromY, toX, toY] of [[280, 45, 200, 88], [320, 45, 400, 88], [180, 120, 180, 163]]) {
		family.beginPath();
		family.moveTo(fromX, fromY);
		family.lineTo(toX, toY);
		family.stroke();
	}
}

// Volcan
const volcano = document.querySelector('#volcan');
let angry = false;

document.querySelector('#mesurer')?.addEventListener('click', () => {
	angry = !angry;
	volcano.src = angry ? '../images/volcan-colere.svg' : '../images/volcan-calme.svg';
	volcano.alt = angry ? 'Le volcan crache de la lave' : 'Le volcan dort';
	document.querySelector('#mesure').textContent = `Nouvelle mesure : ${volcano.alt.toLowerCase()}.`;
});

// Jeux
const say = (selector, message) => (document.querySelector(selector).textContent = message);
const belly = document.querySelector('.caresse');
let pets = 0;
let throws = 0;
let strokeStart = 0;

const pet = () => say('#ronron', `Gérard ronronne. Caresses : ${++pets}.`);
const throwMarshmallow = () => say('#lancers', `Guimauves perdues : ${++throws}.`);
const wake = () => say('#reveil', 'Kévin ouvre un œil, puis le referme.');

belly?.addEventListener('pointerdown', (event) => (strokeStart = event.clientX));
belly?.addEventListener('pointerup', (event) => {
	if (Math.abs(event.clientX - strokeStart) > 80) pet();
});
document.querySelector('#caresser')?.addEventListener('click', pet);

document.querySelector('#lancer')?.addEventListener('click', throwMarshmallow);

const shake = document.querySelector('#secousse');

shake?.addEventListener('change', () => globalThis.DeviceMotionEvent?.requestPermission?.());
document.querySelector('#reveiller')?.addEventListener('click', wake);

const scales = document.querySelector('.loupe img');
let zoom = 1;
const zoomTo = (value) => {
	zoom = Math.min(3, Math.max(1, value));
	scales.style.transform = `scale(${zoom})`;
	say('#zoom', `Zoom : ${Math.round(zoom * 100)} %.`);
};
const fingers = new Map();
let pinchStart = 0;
const spread = () => {
	const [first, second] = [...fingers.values()];
	return Math.hypot(first.x - second.x, first.y - second.y);
};
scales?.parentElement.addEventListener('pointerdown', (event) => {
	fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
	if (fingers.size === 2) pinchStart = spread() / zoom;
});
scales?.parentElement.addEventListener('pointermove', (event) => {
	if (!fingers.has(event.pointerId)) return;
	fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
	if (fingers.size === 2 && pinchStart) zoomTo(spread() / pinchStart);
});
for (const type of ['pointerup', 'pointercancel']) scales?.parentElement.addEventListener(type, (event) => fingers.delete(event.pointerId));
document.querySelector('#agrandir')?.addEventListener('click', () => zoomTo(zoom + 0.5));
document.querySelector('#reduire')?.addEventListener('click', () => zoomTo(zoom - 0.5));

const blowButton = document.querySelector('#souffler');
let breaths = 0;
let blowTimer = 0;
let blewOnPress = false;
let pressing = false;
const breathe = () => say('#souffles', `Les braises rougissent. Souffles : ${++breaths}.`);
const repeatDelay = () => Number(document.querySelector('#delai-souffle')?.value ?? 300);
const repeatInterval = () => Number(document.querySelector('#intervalle-souffle')?.value ?? 300);
const repeatBreath = () => {
	breathe();
	blowTimer = setTimeout(repeatBreath, repeatInterval());
};
const startBlowing = () => {
	clearTimeout(blowTimer);
	blewOnPress = true;
	pressing = true;
	breathe();
	if (repeatDelay()) blowTimer = setTimeout(repeatBreath, repeatDelay());
};
const stopBlowing = () => {
	pressing = false;
	clearTimeout(blowTimer);
};
blowButton?.addEventListener('pointerdown', startBlowing);
blowButton?.addEventListener('keydown', (event) => {
	if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) startBlowing();
});
for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) blowButton?.addEventListener(type, stopBlowing);
// A screen reader activates the button with a lone click, which must still blow once; a held Enter sends a click per repeat.
blowButton?.addEventListener('click', () => {
	if (pressing) return;
	if (!blewOnPress) breathe();
	blewOnPress = false;
});

const keyboard = document.querySelector('.clavier-virtuel');
const capsLock = keyboard?.querySelector('.majuscules');
const message = document.querySelector('#message-kevin');
let audio;
const signalLock = (locked) => {
	audio ??= new AudioContext();
	const beep = audio.createOscillator();
	beep.frequency.value = locked ? 880 : 330;
	beep.connect(audio.destination);
	beep.start();
	beep.stop(audio.currentTime + 0.15);
	navigator.vibrate?.(locked ? 60 : 20);
};
keyboard?.addEventListener('click', ({ target }) => {
	const key = target.closest('button');
	if (!key) return;
	if (key === capsLock) {
		const locked = capsLock.getAttribute('aria-pressed') !== 'true';
		capsLock.setAttribute('aria-pressed', String(locked));
		signalLock(locked);
		say('#majuscules-etat', locked ? 'Majuscules activées.' : 'Majuscules désactivées.');
	} else if (key.classList.contains('effacer')) message.textContent = '';
	else {
		const letter = key.dataset.lettre;
		message.textContent += capsLock.getAttribute('aria-pressed') === 'true' ? letter.toUpperCase() : letter;
	}
});

window.addEventListener('devicemotion', ({ acceleration }) => {
	if (shake?.checked && Math.hypot(acceleration?.x, acceleration?.y, acceleration?.z) > 15) wake();
});

// Recherche
const PAGES = [
	{ file: 'index.html', title: 'Accueil', words: 'refuge dragon portes ouvertes carrousel adresse horaires' },
	{ file: 'pensionnaires.html', title: 'Nos pensionnaires', words: 'Gérard Josiane Kévin humeur charbon vétérinaire' },
	{ file: 'visites.html', title: 'Visites et tarifs', words: 'prix chevalier ronflement horaires pleine lune' },
	{ file: 'adopter.html', title: 'Adopter un dragon', words: 'adoption demande formulaire contact' },
	{ file: 'chiffres.html', title: 'Le refuge en chiffres', words: 'siestes incendies cantine température volcan famille' },
	{ file: 'cantine.html', title: 'Menu de la cantine', words: 'charbon piments repas allergènes' },
	{ file: 'cinema.html', title: 'Le ciné du volcan', words: 'film vidéo corne cloche' },
	{ file: 'jeux.html', title: 'La salle de jeux', words: 'caresser guimauve réveiller course écailles zoom souffler braises clavier' },
	{ file: 'bienvenue.html', title: 'Bienvenue à tous', words: 'anglais arabe langues' },
	{ file: 'direct.html', title: 'Gérard en direct', words: 'relevés sieste' },
	{ file: 'livre-d-or.html', title: "Livre d'or", words: 'mot témoignage avis' },
	{ file: 'reglement.html', title: 'Règlement du refuge', words: 'règles interdit barbecue' },
	{ file: 'espace.html', title: 'Espace adoptant', words: 'connexion compte dossier soigneur appel' },
	{ file: 'musee.html', title: "Le musée de l'Œuf", words: 'Marguerite collection coquille' },
];
const results = document.querySelector('#resultats');
const query = new URLSearchParams(location.search).get('q')?.trim();

if (results && query) {
	const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
	const found = PAGES.filter(({ title, words }) => plain(`${title} ${words}`).includes(plain(query)));
	document.querySelector('#q').value = query;
	document.title = `${found.length} résultat(s) pour « ${query} » - Le Refuge des Vieilles Flammes`;
	document.querySelector('#nombre-de-resultats').textContent = `${found.length} résultat(s) pour « ${query} ».`;
	for (const { file, title } of found) {
		const link = document.createElement('a');
		link.href = file;
		link.textContent = title;
		results.appendChild(document.createElement('li')).append(link);
	}
}

// Lecteur du ciné
for (const player of document.querySelectorAll('.lecteur')) {
	const video = player.querySelector('video');
	const track = video.textTracks[0];
	const playButton = player.querySelector('.lecteur-lecture');
	const soundButton = player.querySelector('.lecteur-son');
	const subtitlesButton = player.querySelector('.lecteur-sous-titres');
	const versionButtons = [...player.querySelectorAll('.lecteur-audiodescription, .lecteur-doublage')];
	const cueStyle = document.head.appendChild(document.createElement('style'));
	const pressed = (button) => button.getAttribute('aria-pressed') === 'true';

	playButton.addEventListener('click', () => (video.paused ? video.play() : video.pause()));
	video.addEventListener('play', () => (playButton.textContent = 'Pause'));
	video.addEventListener('pause', () => (playButton.textContent = 'Lecture'));

	soundButton?.addEventListener('click', () => {
		video.muted = !video.muted;
		soundButton.setAttribute('aria-pressed', String(video.muted));
	});

	subtitlesButton?.addEventListener('click', () => {
		track.mode = pressed(subtitlesButton) ? 'hidden' : 'showing';
		subtitlesButton.setAttribute('aria-pressed', String(track.mode === 'showing'));
	});

	// The dub and the audio description are other files of the same film: switch, and pick up where it was.
	for (const button of versionButtons) {
		button.addEventListener('click', () => {
			const on = !pressed(button);
			for (const other of versionButtons) other.setAttribute('aria-pressed', 'false');
			button.setAttribute('aria-pressed', String(on));
			const { currentTime, paused } = video;
			video.src = on ? video.dataset[button.classList.contains('lecteur-doublage') ? 'doublage' : 'audiodescription'] : video.dataset.originale;
			video.addEventListener('loadedmetadata', () => {
				video.currentTime = currentTime;
				if (!paused) video.play();
			}, { once: true });
		});
	}

	// An empty choice leaves the system's caption settings in charge.
	const settings = [...player.querySelectorAll('[data-cue]')];
	const applyCueStyle = () => {
		const value = (name) => settings.find((select) => select.dataset.cue === name)?.value ?? '';
		const rules = ['font-size', 'font-family', 'color'].filter(value).map((name) => `${name}: ${value(name)};`);
		if (value('--contour')) rules.push(`text-shadow: ${[[-1, 0], [1, 0], [0, -1], [0, 1]].map(([x, y]) => `${x}px ${y}px 0 ${value('--contour')}`).join(', ')};`);
		if (value('--fond') || value('--opacite')) rules.push(`background-color: rgba(${value('--fond') || '0, 0, 0'}, ${value('--opacite') || '0.8'});`);
		cueStyle.textContent = rules.length ? `.lecteur video::cue { ${rules.join(' ')} }` : '';
	};
	for (const select of settings) select.addEventListener('change', applyCueStyle);
}

// Alerte
const alertBox = document.querySelector('.alerte');
alertBox?.querySelector('.alerte-fermer').addEventListener('click', () => {
	alertBox.hidden = true;
	// The button that had the focus is gone: the focus goes on to the content rather than to the top of the page.
	document.querySelector('#contenu')?.focus();
});
// The alert wraps on narrow screens: the room kept under it follows its real height.
if (alertBox) new ResizeObserver(() => document.documentElement.style.setProperty('--alerte', `${alertBox.offsetHeight}px`)).observe(alertBox);

// Adresse de livraison
const sameAddress = document.querySelector('#meme-adresse');
sameAddress?.addEventListener('change', () => {
	if (sameAddress.checked) document.querySelector('#livraison').value = document.querySelector('#foyer').value;
});

// Contraste renforcé
const contrastButton = document.querySelector('.contraste-bouton');
const setContrast = (on) => {
	document.documentElement.classList.toggle('contraste', on);
	contrastButton?.setAttribute('aria-pressed', String(on));
	localStorage.setItem('refuge-contraste', on ? 'oui' : 'non');
};
setContrast(localStorage.getItem('refuge-contraste') === 'oui');
contrastButton?.addEventListener('click', () => setContrast(!document.documentElement.classList.contains('contraste')));

// Espace adoptant
const showStatus = (selector, text) => {
	const status = document.querySelector(selector);
	if (status) status.textContent = text;
};
document.querySelector('#connexion')?.addEventListener('submit', () => showStatus('.espace-etat', 'Démonstration : la connexion est simulée.'));
document.querySelector('.valider-visage')?.addEventListener('click', () => showStatus('.validation-etat', "Démonstration : aucune caméra n'est utilisée."));
document.querySelector('.valider-code')?.addEventListener('click', () => showStatus('.validation-etat', 'Démonstration : un code serait envoyé à votre adresse.'));
const callButton = document.querySelector('.appel-voix');
callButton?.addEventListener('click', () => {
	const calling = callButton.getAttribute('aria-pressed') !== 'true';
	callButton.setAttribute('aria-pressed', String(calling));
	showStatus('.appel-etat', calling ? 'Appel en cours. Démonstration : personne ne décroche, le soigneur fait la sieste.' : 'Appel terminé.');
});

// Carte souvenir
const cardForm = document.querySelector('#carte-souvenir');
if (cardForm) {
	const field = (name) => cardForm.elements[name];
	const escapeHtml = (text) => text.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);

	const toHtml = (text) => {
		const blocks = [];
		for (const line of text.split('\n').map((value) => value.trim()).filter(Boolean)) {
			if (line.startsWith('# ')) blocks.push(`<h4>${escapeHtml(line.slice(2))}</h4>`);
			else if (line.startsWith('- ')) {
				if (!blocks.at(-1)?.startsWith('<ul>')) blocks.push('<ul></ul>');
				blocks[blocks.length - 1] = blocks.at(-1).replace('</ul>', `<li>${escapeHtml(line.slice(2))}</li></ul>`);
			} else blocks.push(`<p>${escapeHtml(line)}</p>`);
		}
		return blocks.join('');
	};

	const imageHtml = () => {
		const file = field('image').value;
		if (!file) return '';
		const alt = field('decorative')?.checked ? '' : (field('alt')?.value.trim() ?? '');
		return `<img src="../images/${file}" alt="${escapeHtml(alt)}">`;
	};

	const problems = () => {
		const found = [];
		if (!field('titre').value.trim()) found.push({ message: "La carte n'a pas de titre.", fix: 'Donnez-lui un titre court dans « Titre de la carte ».' });
		if (field('image').value && !field('decorative')?.checked && !field('alt')?.value.trim()) {
			found.push({ message: "L'image n'a pas de texte de remplacement.", fix: "Décrivez-la dans « Texte de remplacement de l'image », ou cochez « Image décorative » si elle n'apporte rien." });
		}
		return found;
	};

	const verification = cardForm.querySelector('.carte-verification');
	const cardStatus = cardForm.querySelector('.carte-etat');
	cardForm.querySelector('.carte-verifier').addEventListener('click', () => {
		const found = problems();
		const list = document.createElement('ul');
		list.append(
			...found.map(({ message, fix }) => {
				const item = document.createElement('li');
				item.textContent = fix ? `${message} Suggestion : ${fix}` : message;
				return item;
			}),
		);
		verification.replaceChildren(...(found.length ? [list] : []));
		cardStatus.textContent = found.length ? '' : 'Aucune erreur trouvée.';
	});

	cardForm.addEventListener('submit', (event) => {
		event.preventDefault();
		const preview = document.querySelector('.carte-apercu');
		preview.className = `carte-apercu carte-${field('modele').value}`;
		preview.innerHTML = `<h3>${escapeHtml(field('titre').value.trim() || 'Sans titre')}</h3>${imageHtml()}${toHtml(field('texte').value)}`;
		cardStatus.textContent = 'Carte créée : elle s’affiche sous le formulaire.';
	});
}
