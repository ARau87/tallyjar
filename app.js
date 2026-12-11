// Tallyjar app: state, storage and rendering. Maths lives in split.js.
(() => {
  const { MAX_PEOPLE, balances, settleUp, formatEuro } = window.Tallyjar;
  const KEY = 'tallyjar-v1';

  const demo = () => ({
    people: ['Ana', 'Ben', 'Chidi'],
    expenses: [
      { what: 'Groceries', paidBy: 'Ana', amountCents: 8460, shares: { Ana: 1, Ben: 1, Chidi: 1 } },
      { what: 'Internet', paidBy: 'Ben', amountCents: 3999, shares: { Ana: 1, Ben: 1, Chidi: 1 } },
      { what: 'Cleaning supplies', paidBy: 'Chidi', amountCents: 1840, shares: { Ana: 1, Ben: 1, Chidi: 1 } },
    ],
  });

  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Array.isArray(saved.people)) return saved;
    } catch (err) { /* storage unavailable: fall back to demo data */ }
    return demo();
  };
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* keep state in memory */ }
  };

  let state = load();
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function render() {
    const people = $('people');
    people.replaceChildren(...state.people.map((p) => el('span', 'chip', p)));
    $('person-note').textContent = state.people.length >= MAX_PEOPLE
      ? `Tallyjar is free for up to ${MAX_PEOPLE} people in a jar.`
      : '';

    $('paid-by').replaceChildren(...state.people.map((p) => {
      const o = el('option', '', `${p} paid`);
      o.value = p;
      return o;
    }));

    $('shares').replaceChildren(...state.people.map((p) => {
      const label = el('label', '', `${p} `);
      const input = el('input');
      input.type = 'number'; input.min = '0'; input.step = '1'; input.value = '1';
      input.dataset.person = p;
      input.setAttribute('aria-label', `${p} shares`);
      label.append(input, ' shares');
      return label;
    }));

    const b = balances(state.people, state.expenses);
    $('balances').replaceChildren(...state.people.map((p) => {
      const li = el('li');
      const cents = b[p];
      const text = cents === 0 ? 'even' : cents > 0 ? `is owed ${formatEuro(cents)}` : `owes ${formatEuro(-cents)}`;
      li.append(el('span', '', p), el('span', cents >= 0 ? 'owed' : 'owes', text));
      return li;
    }));

    const payments = settleUp(b);
    $('payments').replaceChildren(...(payments.length
      ? payments.map((p) => el('div', 'pay', `${p.from} pays ${p.to} ${formatEuro(p.cents)}`))
      : [el('p', 'note', 'Everyone is even.')]));

    $('expenses').replaceChildren(...state.expenses.map((e) => {
      const li = el('li');
      const left = el('span', '', e.what || 'Expense');
      left.append(' ', el('small', '', `paid by ${e.paidBy}`));
      li.append(left, el('span', '', formatEuro(e.amountCents)));
      return li;
    }));
  }

  $('person-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = $('person-name').value.trim();
    if (!name || state.people.includes(name) || state.people.length >= MAX_PEOPLE) return;
    state.people.push(name);
    $('person-name').value = '';
    save(); render();
  });

  $('expense-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const amountCents = Math.round(parseFloat($('amount').value) * 100);
    const shares = {};
    document.querySelectorAll('#shares input').forEach((i) => {
      const w = parseInt(i.value, 10) || 0;
      if (w > 0) shares[i.dataset.person] = w;
    });
    if (!(amountCents > 0) || !Object.keys(shares).length) return;
    state.expenses.push({ what: $('what').value.trim(), paidBy: $('paid-by').value, amountCents, shares });
    $('amount').value = ''; $('what').value = '';
    save(); render();
  });

  $('reset').addEventListener('click', () => { state = demo(); save(); render(); });

  render();
})();
