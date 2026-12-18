'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

// A fine geometric border on the opening page.
function ornament() {
  const petals = [
    '<circle r="68"/><circle r="76"/><circle r="130"/><circle r="139"/><circle r="213"/><circle r="219"/>',
    ...Array.from({ length: 24 }, (_, i) => '<g transform="rotate(' + i * 15 + ')">' +
      '<path d="M0-69Q-18-97 0-128Q18-97 0-69ZM0-79Q-8-96 0-115Q8-96 0-79Z M0-140C-19-158-30-182 0-208C30-182 19-158 0-140ZM0-150Q-22-173 0-198Q22-173 0-150Z M0-211Q-12-237 0-257Q12-237 0-211Z"/>' +
      '<path transform="rotate(7.5)" d="M0-78Q-7-95 0-115Q7-95 0-78ZM0-210Q-24-176 0-137Q24-176 0-210ZM0-209C-19-180-8-158 0-144C8-158 19-180 0-209ZM0-221L9-237L0-251L-9-237Z"/>' +
      '<circle r="3" cy="-175"/><circle r="2" cy="-233"/></g>')
  ];
  $('.filigree').innerHTML = '<svg viewBox="-260 -260 520 520" fill="none" stroke="currentColor" stroke-width="1">' + petals.join('') + '</svg>';
}
ornament();

const menu = $('.menu');
const nav = $('#navigation');
function toggleNav(show) {
  nav.classList.toggle('show', show);
  menu.setAttribute('aria-expanded', String(show));
}
menu.onclick = () => toggleNav(!nav.classList.contains('show'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleNav(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('show')) {
    toggleNav(false);
    menu.focus();
  }
});
const links = $$('nav a[href^="#"]');
function activeLink() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const current = atEnd ? links.at(-1) : links.findLast(link =>
    $(link.hash).getBoundingClientRect().top <= $('.top').offsetHeight + 70
  ) || links[0];
  links.forEach(link => {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
activeLink();
window.addEventListener('scroll', activeLink, {passive:true});
window.addEventListener('resize', activeLink);

$$('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog || event.target.classList.contains('stage')) dialog.close();
  };
});

const photos = {
  bedroom7: 'Guest room with a floral wall and television',
  helpdesk1: 'Reception desk at Om Palace',
  bedroom3: 'Guest room with red cushions and a dressing area',
  bedroom4: 'Sunlit guest room with a coloured ceiling',
  bedroom8: 'Floral detail above the headboard',
  hotel: 'Om Palace hotel exterior',
  helpdesk2: 'Hotel entrance and reception',
  bedroom1: 'Deluxe AC Room',
  bedroom9: 'Standard Normal Room',
  bedroom5: 'Executive Deluxe Room',
  bedroom6: 'Guest room with two beds and red cushions',
  bedroom2: 'Guest room with blue curtains and a red bedspread',
  tv1: 'Room television with accent lighting',
  tv2: 'Room television and shelving'
};
const urls = id => 'photos/' + id + '.jpg';
const photoIds = Object.keys(photos);
const heroIds = ['hotel', 'bedroom1', 'bedroom9', 'bedroom5', 'helpdesk2'];
const wrapIndex = (n, size) => (n + size) % size;
const pad = n => String(n).padStart(2, '0');

function handleSwipe(area, change) {
  let origin = null;
  let swiped = false;
  area.addEventListener('pointerdown', e => {
    origin = [e.clientX,e.clientY];
    swiped = false;
    area.setPointerCapture(e.pointerId);
  });
  area.addEventListener('pointerup', e => {
    if (!origin) return;
    const dx = e.clientX - origin[0];
    const dy = e.clientY - origin[1];
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      change(dx > 0 ? -1 : 1);
    }
    origin = null;
  });
  area.addEventListener('click', e => {
    if (swiped && e.detail) e.stopImmediatePropagation();
    swiped = false;
  },true);
  area.ondragstart = e => e.preventDefault();
}
function wireCarousel(root, target, change) {
  root.querySelector('.prev').onclick = () => change(-1);
  root.querySelector('.next').onclick = () => change(1);
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      change(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  handleSwipe(target, change);
}
let slide = 0;
let currentRequest = 0;
const heroButton = $('.hero-photo');
heroButton.firstElementChild.dataset.id = heroIds[0];
function switchSlide(direction) {
  slide = wrapIndex(slide + direction, heroIds.length);
  const id = heroIds[slide];
  const request = ++currentRequest;
  const photo = new Image();
  photo.dataset.id = id;
  photo.alt = photos[id];
  photo.className = 'incoming';
  photo.onload = () => {
    if (request !== currentRequest) return;
    const last = heroButton.lastElementChild;
    heroButton.replaceChildren(last, photo);
    photo.onanimationend = () => {
      if (heroButton.lastElementChild === photo) last.remove();
    };
  };
  photo.src = urls(id);
  $('#current').textContent = pad(slide + 1);
  $('#photo-name').textContent = photos[id];
  $('.track').style.setProperty('--percent', (slide+1) * 100 / heroIds.length + '%');
  heroButton.setAttribute('aria-label', 'Enlarge ' + photos[id]);
}
wireCarousel($('.hero-frame'), heroButton, switchSlide);
heroButton.onclick = () => viewPhoto(heroIds[slide]);

const viewer = $('#viewer');
let viewing;
function viewPhoto(id) {
  viewing = photoIds.indexOf(id);
  $('#full-photo').src = urls(id);
  $('#full-photo').alt = photos[id];
  $('figcaption').textContent = (viewing+1) + ' / ' + photoIds.length + ' · ' + photos[id];
  if (!viewer.open) viewer.showModal();
}
wireCarousel(viewer,$('#full-photo'),delta => {
  viewPhoto(photoIds[wrapIndex(viewing + delta, photoIds.length)]);
});

const grid = $('#collection');
const toggleGrid = $('#all-photos');
photoIds.forEach((id, index) => {
  const tile = $('article .picture').cloneNode(true);
  tile.dataset.photo = id;
  tile.setAttribute('aria-label','Enlarge ' + photos[id]);
  const img = tile.querySelector('img');
  img.src = urls(id);
  img.alt = photos[id];
  tile.hidden = index >= 5;
  grid.append(tile);
});
$$('[data-photo]').forEach(tile => tile.onclick = () => viewPhoto(tile.dataset.photo));
function setGrid(open) {
  [...grid.children].slice(5).forEach(tile => tile.hidden = !open);
  toggleGrid.setAttribute('aria-expanded',String(open));
  $('#all-photos span').textContent = open ? 'Show fewer photos' : 'View all 14 photos';
  $('.collapse').hidden = !open;
  if (!open) $('#gallery').scrollIntoView({block:'start'});
  else {
    const next = grid.children[5];
    next.focus({preventScroll:true});
    if (next.getBoundingClientRect().top > window.innerHeight * .75) next.scrollIntoView({block:'center'});
  }
}
toggleGrid.onclick = () => setGrid(toggleGrid.getAttribute('aria-expanded') !== 'true');
$('.collapse').onclick = () => {
  setGrid(false);
  toggleGrid.focus({preventScroll:true});
};
$('#view-map').onclick = () => {
  const map = document.createElement('iframe');
  map.title = 'Hotel Om Palace, Mandvi on Google Maps';
  map.src = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3683.9168478496464!2d69.33621419999999!3d22.8601449!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39512530d9cb5ab3%3A0xc3f1fdfce7fb9dbf!2sHotel%20Om%20Palace%20-%20Best%20Hotel%2C%20Rooms%2C%20Restaurant!5e0!3m2!1sen!2sin!4v1710000000000!5m2!1sen!2sin';
  map.referrerPolicy = 'no-referrer-when-downgrade';
  map.allowFullscreen = true;
  $('.map').replaceChildren(map);
  map.focus();
};

// Keep all dates as ISO calendar days. "Today" is the day at the hotel.
const checkIn = $('#checkIn');
const checkOut = $('#checkOut');
const datePanel = $('#date-panel');
const iso = d => d.toISOString().slice(0,10);
const utc = value => new Date(value + 'T00:00:00Z');
const displayDate = (day, options) => day.toLocaleDateString('en-GB',{timeZone:'UTC', ...options});
const indiaToday = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'
}).format(new Date());
function nextDate(value) {
  const day = utc(value);
  day.setUTCDate(day.getUTCDate()+1);
  return iso(day);
}
function refreshDates() {
  const today = indiaToday();
  checkIn.min = today;
  checkOut.min = nextDate(checkIn.value > today ? checkIn.value : today);
  if (checkOut.value && checkOut.value < checkOut.min) checkOut.value = '';
  [checkIn,checkOut].forEach((field,i) => {
    $(i ? '#departure' : '#arrival').textContent = field.value ?
      displayDate(utc(field.value), {day:'numeric',month:'short',year:'numeric'}) : 'Select date';
  });
}
refreshDates();
checkIn.addEventListener('change',refreshDates);
checkOut.addEventListener('change',refreshDates);
let dateField;
let month;
function showCalendar(field) {
  refreshDates();
  dateField = field;
  const isArrival = field === checkIn;
  $('#date-title').textContent = isArrival ? 'Check-in' : 'Check-out';
  month = utc(field.value >= field.min ? field.value : field.min);
  month.setUTCDate(1);
  paintCalendar();
  if (!datePanel.open) datePanel.showModal();
  ($('#days .selected:enabled') || $('#days button:enabled'))?.focus({preventScroll:true});
}
function paintCalendar() {
  $('#month').textContent = displayDate(month,{month:'long',year:'numeric'});
  $('#date-panel .prev').disabled = iso(month).slice(0,7) <= dateField.min.slice(0,7);
  const days = $('#days');
  days.replaceChildren();
  const day = new Date(month);
  while (day.getUTCMonth() === month.getUTCMonth()) {
    const value = iso(day);
    const button = document.createElement('button');
    button.textContent = day.getUTCDate();
    button.setAttribute('aria-label',displayDate(day,{dateStyle:'full'}));
    if (day.getUTCDate() === 1) button.style.gridColumnStart = day.getUTCDay()+1;
    button.disabled = value < dateField.min;
    if (value === checkIn.min) button.classList.add('today');
    button.setAttribute('aria-pressed', String(value === dateField.value));
    if (value === checkIn.value || value === checkOut.value) button.classList.add('selected');
    if (checkIn.value && value > checkIn.value && value < checkOut.value) button.classList.add('between');
    button.onclick = () => {
      dateField.value = value;
      refreshDates();
      if (dateField === checkIn) showCalendar(checkOut);
      else datePanel.close();
    };
    days.append(button);
    day.setUTCDate(day.getUTCDate()+1);
  }
}
$$('[data-date]').forEach(btn => {
  btn.onclick = () => showCalendar($('#' + btn.dataset.date));
});
function changeMonth(amount) {
  month.setUTCMonth(month.getUTCMonth()+amount);
  paintCalendar();
}
$('#date-panel .prev').onclick = () => changeMonth(-1);
$('#date-panel .next').onclick = () => changeMonth(1);
$('#clear-date').onclick = () => {
  checkIn.value = checkOut.value = '';
  refreshDates();
  datePanel.close();
};

// Stepper positions use the same options and group thresholds as the form.
const adults = $('#guestCount');
const children = $('#childCount');
const rooms = $('#roomCount');
const group = [adults,children,rooms];
const guestPanel = $('#guest-panel');
function refreshParty() {
  const total = adults.selectedIndex + 1 + children.selectedIndex;
  const grouped = adults.selectedIndex === 3 || children.selectedIndex === 3;
  $('#party').textContent = total + (grouped ? '+' : '') + (total === 1 ? ' Guest, ' : ' Guests, ') + rooms.selectedOptions[0].text;
}
group.forEach(field => field.onchange = refreshParty);
$('#occupancy').onclick = () => {
  const counters = $('#counters');
  counters.replaceChildren();
  const draft = group.map(field => field.selectedIndex);
  ['Adults','Children','Rooms'].forEach((name, i) => {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = '<span>' + name + '</span><div class="step"><button class="round" aria-label="Decrease ' + name + '">−</button><output aria-label="' + name + '"></output><button class="round" aria-label="Increase ' + name + '">+</button></div>';
    const [minus,plus] = row.querySelectorAll('button');
    function update() {
      minus.disabled = draft[i] === 0;
      plus.disabled = draft[i] === group[i].length - 1;
      row.querySelector('output').value = draft[i] + (i === 1 ? 0 : 1) + (plus.disabled ? '+' : '');
    }
    minus.onclick = () => { draft[i]--; update(); };
    plus.onclick = () => { draft[i]++; update(); };
    update();
    counters.append(row);
  });
  $('#apply-party').onclick = () => {
    group.forEach((field,i) => field.selectedIndex = draft[i]);
    refreshParty();
    guestPanel.close();
  };
  guestPanel.showModal();
};

const booking = $('#booking');
const roomType = $('#roomSelected');
function toggleCustom() {
  $('#custom').hidden = roomType.value !== 'Custom Room Choice';
}
roomType.onchange = toggleCustom;
$$('[data-book]').forEach(button => {
  button.onclick = () => {
    refreshDates();
    if (button.dataset.book) roomType.value = button.dataset.book;
    toggleCustom();
    booking.showModal();
    booking.scrollTop = 0;
  };
});
function reservationUrl() {
  let room = roomType.value;
  if (room === 'Custom Room Choice') {
    const details = $('#customRoomText').value.trim();
    room = details ? 'Custom Choice (' + details + ')' : 'Custom Requirement Selection';
  }
  const notes = $('#specialNotes').value.trim();
  const message = [
    'Om Palace Mandvi - Booking Request','',
    '• Guest Name: ' + $('#guestName').value.trim(),
    '• Room Type: ' + room,
    '• Rooms Required: ' + rooms.value,
    '• Check-In Date: ' + checkIn.value,
    '• Check-Out Date: ' + checkOut.value,
    '• Adults Count: ' + adults.value,
    '• Children Count: ' + children.value,
    ...(notes ? ['• Requirements Note: ' + notes] : []),
    '',
    '*Note:* I understand that a 50% advance payment is required to finalize this booking and I will follow up with a verification call.'
  ].join('\n');
  return 'https://wa.me/919825325189?text=' + encodeURIComponent(message);
}
$('#reservation').onsubmit = event => {
  event.preventDefault();
  refreshDates();
  if (event.currentTarget.reportValidity()) window.open(reservationUrl(), '_blank', 'noopener,noreferrer');
};
window.addEventListener('pageshow', () => {
  refreshDates();
  refreshParty();
  toggleCustom();
});
