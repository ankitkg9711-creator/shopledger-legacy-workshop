'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const orders = require('../lib/orders');
const ledger = require('../lib/ledger');

function orderHistory() {
  return {
    orders: [
      { id: 1001, date: '28/12/2021' },
      { id: 1004, date: '30/01/2022' },
      { id: 1008, date: '15/03/2022' },
    ],
  };
}

function khataAccount() {
  return {
    customers: [
      {
        id: 1,
        name: 'Meera Joshi',
        openingBalance: 0,
        totalBilled: 2432.01,
        totalSettled: 1200,
      },
    ],
    settlements: [],
    nextSettlementId: 1,
  };
}

test('REGRESSION: order history sorts by actual date, newest first', () => {
  const result = orders.list(orderHistory());

  assert.deepEqual(result.map((order) => order.id), [1008, 1004, 1001]);
});

test('REGRESSION: a January date range excludes December and March orders', () => {
  const result = orders.list(orderHistory(), {
    from: '2022-01-01',
    to: '2022-01-31',
  });

  assert.deepEqual(result.map((order) => order.id), [1004]);
});

test('REGRESSION: a cross-year date range includes both endpoints', () => {
  const result = orders.list(orderHistory(), {
    from: '2021-12-28',
    to: '2022-03-15',
  });

  assert.deepEqual(result.map((order) => order.id), [1008, 1004, 1001]);
});

test('REGRESSION: one-sided date filters accept day-first dates and reject invalid dates', () => {
  const db = orderHistory();

  assert.deepEqual(orders.list(db, { from: '30/01/2022' }).map((order) => order.id), [1008, 1004]);
  assert.deepEqual(orders.list(db, { to: '30/01/2022' }).map((order) => order.id), [1004, 1001]);
  assert.deepEqual(orders.list(db, { from: '2022-02-30' }), []);
  assert.deepEqual(orders.list(db, { to: 'invalid' }), []);
});

test('REGRESSION: order history uses descending order IDs for orders on the same day', () => {
  const db = orderHistory();
  db.orders.push({ id: 1009, date: '15/03/2022' });

  assert.deepEqual(orders.list(db).map((order) => order.id), [1009, 1008, 1004, 1001]);
});

test('REGRESSION: a string Khata settlement adds numerically and reduces the balance', () => {
  const db = khataAccount();
  assert.equal(ledger.listCustomers(db)[0].balance, 1232.01);

  const result = ledger.recordSettlement(db, 1, '500', 'upi');

  assert.equal(result.ok, true);
  assert.equal(result.settlement.amount, 500);
  assert.equal(db.settlements.length, 1);
  assert.equal(db.settlements[0], result.settlement);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  const [customer] = ledger.listCustomers(db);
  assert.equal(customer.totalSettled, 1700);
  assert.equal(customer.balance, 732.01);
});

test('CURRENT BEHAVIOUR: a numeric Khata settlement adds the amount and reduces the balance', () => {
  const db = khataAccount();

  const result = ledger.recordSettlement(db, 1, 500, 'upi');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
});

test('REGRESSION: invalid Khata amounts leave the account and settlement log untouched', () => {
  const db = khataAccount();
  const before = structuredClone(db);

  for (const amount of ['invalid', ' ', '0', '-500', 'Infinity', '1e309', 1e308, true, [500], {}, null]) {
    assert.equal(ledger.recordSettlement(db, 1, amount, 'upi').ok, false, String(amount));
    assert.deepEqual(db, before);
  }
});
