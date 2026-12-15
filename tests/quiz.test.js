import test from 'node:test';
import assert from 'node:assert/strict';
import { grade, newRound, questions } from '../src/questions.js';

test('九题三语均有完整题干和四个选项，答案对应原始顺序', () => {
  assert.equal(questions.length, 9);
  assert.equal(new Set(questions.map(q => q.id)).size, 9);
  for (const question of questions) {
    for (const lang of ['zh', 'en', 'yue']) {
      const words = question[lang];
      assert.equal(words.length, 5);
      assert.ok(words.every(text => text.trim()));
    }
  }
  assert.deepEqual(grade([1, 2, 0, 3, 1, 2, 0, 3, 1]), []);
  assert.deepEqual(grade([1, 2, 3, 3, 1, 2, 0, 3, 1]), [2]);
  assert.throws(() => grade([1]));
  assert.throws(() => grade(Array(9).fill(-1)));
});

test('每次重试独立洗牌，选项不重不漏，存档可恢复', () => {
  const round = newRound();
  assert.equal(round.orders.length, 9);
  for (const order of round.orders) assert.deepEqual(order.slice().sort(), [0,1,2,3]);
  round.answers.push(round.orders[0][1]);
  round.selected = round.orders[1][0];
  assert.deepEqual(JSON.parse(JSON.stringify(round)), round);
  assert.equal(newRound().answers.length, 0);
});
