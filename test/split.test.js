const assert = require('node:assert');
const { splitExpense, balances, settleUp } = require('../split.js');

// Even split keeps every cent.
const even = splitExpense(1000, { Ana: 1, Ben: 1, Chidi: 1 });
assert.strictEqual(even.Ana + even.Ben + even.Chidi, 1000);

// Weighted split: 2 shares pay twice as much.
const weighted = splitExpense(90000, { Ana: 2, Ben: 1, Chidi: 1 });
assert.deepStrictEqual(weighted, { Ana: 45000, Ben: 22500, Chidi: 22500 });

// Demo data settles with two payments and balances sum to zero.
const people = ['Ana', 'Ben', 'Chidi'];
const all = { Ana: 1, Ben: 1, Chidi: 1 };
const expenses = [
  { paidBy: 'Ana', amountCents: 8460, shares: all },
  { paidBy: 'Ben', amountCents: 3999, shares: all },
  { paidBy: 'Chidi', amountCents: 1840, shares: all },
];
const b = balances(people, expenses);
assert.strictEqual(b.Ana + b.Ben + b.Chidi, 0);
const payments = settleUp(b);
assert.strictEqual(payments.length, 2);
console.log('balances', b);
console.log('payments', payments);
console.log('ok');
