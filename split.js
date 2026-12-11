// Split and settle-up maths for Tallyjar. All amounts are integer cents.

const MAX_PEOPLE = 4;

// Split an expense by weights. Leftover cents go to the largest weights first.
function splitExpense(amountCents, shares) {
  const names = Object.keys(shares).filter((n) => shares[n] > 0);
  const totalWeight = names.reduce((sum, n) => sum + shares[n], 0);
  const owed = {};
  let assigned = 0;
  for (const n of names) {
    owed[n] = Math.floor((amountCents * shares[n]) / totalWeight);
    assigned += owed[n];
  }
  const byWeight = [...names].sort((a, b) => shares[b] - shares[a] || a.localeCompare(b));
  for (let i = 0; assigned < amountCents; i += 1, assigned += 1) {
    owed[byWeight[i % byWeight.length]] += 1;
  }
  return owed;
}

// Positive balance = is owed money. Negative = owes money.
function balances(people, expenses) {
  const result = Object.fromEntries(people.map((p) => [p, 0]));
  for (const e of expenses) {
    result[e.paidBy] += e.amountCents;
    const owed = splitExpense(e.amountCents, e.shares);
    for (const n of Object.keys(owed)) result[n] -= owed[n];
  }
  return result;
}

// Greedy settle-up: the biggest debtor pays the biggest creditor until all are clear.
function settleUp(balanceMap) {
  const debtors = [];
  const creditors = [];
  for (const [name, cents] of Object.entries(balanceMap)) {
    if (cents < 0) debtors.push({ name, cents: -cents });
    if (cents > 0) creditors.push({ name, cents });
  }
  const payments = [];
  while (debtors.length && creditors.length) {
    debtors.sort((a, b) => b.cents - a.cents);
    creditors.sort((a, b) => b.cents - a.cents);
    const d = debtors[0];
    const c = creditors[0];
    const pay = Math.min(d.cents, c.cents);
    payments.push({ from: d.name, to: c.name, cents: pay });
    d.cents -= pay;
    c.cents -= pay;
    if (d.cents === 0) debtors.shift();
    if (c.cents === 0) creditors.shift();
  }
  return payments;
}

function formatEuro(cents) {
  return `€${(cents / 100).toFixed(2)}`;
}

const api = { MAX_PEOPLE, splitExpense, balances, settleUp, formatEuro };
if (typeof module !== 'undefined') module.exports = api;
if (typeof window !== 'undefined') window.Tallyjar = api;
