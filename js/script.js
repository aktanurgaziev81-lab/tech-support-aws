// ===== Данные =====
let tickets = [];
const $ = (id) => document.getElementById(id);

function load() {
  try { tickets = JSON.parse(localStorage.getItem('tickets') || '[]'); }
  catch (e) { tickets = []; }
}
function save() {
  try { localStorage.setItem('tickets', JSON.stringify(tickets)); } catch (e) {}
}
function formatDate(iso) {
  const d = new Date(iso), p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// ===== Сообщения =====
function showMsg(text, ok) {
  const m = $('msg');
  m.textContent = text;
  m.className = 'msg' + (ok ? ' ok' : '');
}

// ===== Создание заявки =====
$('ticketForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('name').value.trim();
  const room = $('room').value.trim();
  const email = $('email').value.trim();
  const category = $('category').value;
  const priority = $('priority').value;
  const text = $('text').value.trim();

  if (!name || !room || !email || !category || !priority || !text) {
    return showMsg('Пожалуйста, заполните все обязательные поля.');
  }
  if (!email.includes('@')) {
    return showMsg('Email должен содержать символ @, например: student@example.com');
  }
  if (text.length < 10) {
    return showMsg('Описание проблемы должно содержать минимум 10 символов.');
  }

  const id = tickets.reduce((max, t) => Math.max(max, t.id), 0) + 1;
  tickets.push({ id, name, room, email, category, priority, text,
                 created: new Date().toISOString(), status: 'Новая' });
  save();
  $('ticketForm').reset();
  showMsg('Заявка №' + id + ' создана.', true);
  render();
});

// ===== Отображение (textContent защищает от XSS) =====
function line(label, value, cls) {
  const p = document.createElement('p');
  const k = document.createElement('span');
  k.className = 'k';
  k.textContent = label + ': ';
  const v = document.createElement('span');
  v.textContent = value;
  if (cls) v.className = cls;
  p.append(k, v);
  return p;
}

function card(t) {
  const el = document.createElement('article');
  el.className = 'ticket' + (t.status === 'Выполнено' ? ' done' : '');
  const h = document.createElement('h3');
  const title = document.createElement('span');
  title.textContent = 'Заявка №' + t.id;
  const badge = document.createElement('span');
  badge.className = 'badge p-' + t.priority;
  badge.textContent = t.priority;
  h.append(title, badge);
  el.append(h,
    line('Пользователь', t.name),
    line('Кабинет', t.room),
    line('Email', t.email),
    line('Категория', t.category),
    line('Описание', t.text),
    line('Создано', formatDate(t.created)),
    line('Статус', t.status, t.status === 'Новая' ? 'status-new' : 'status-done'));
  if (t.status === 'Новая') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = 'Выполнено';
    b.addEventListener('click', () => { t.status = 'Выполнено'; save(); render(); });
    el.append(b);
  }
  return el;
}

function render() {
  const q = $('search').value.trim().toLowerCase();
  const f = $('filter').value;
  const shown = tickets.filter((t) => {
    if (f === 'new' && t.status !== 'Новая') return false;
    if (f === 'done' && t.status !== 'Выполнено') return false;
    return !q || [t.name, t.category, t.text].some((s) => s.toLowerCase().includes(q));
  });
  const list = $('list');
  list.replaceChildren();
  if (!shown.length) {
    const p = document.createElement('p');
    p.className = 'empty';
    p.textContent = tickets.length ? 'Ничего не найдено.' : 'Заявок пока нет. Создайте первую заявку.';
    list.append(p);
  } else {
    shown.slice().reverse().forEach((t) => list.append(card(t)));
  }
  $('count').textContent = 'Найдено заявок: ' + shown.length + ' из ' + tickets.length;
}

$('searchBtn').addEventListener('click', render);
$('search').addEventListener('input', render);
$('filter').addEventListener('change', render);

load();
render();
