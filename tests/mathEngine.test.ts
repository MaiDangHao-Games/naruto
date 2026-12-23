import assert from 'node:assert/strict';
import test from 'node:test';
import { generateMathQuestion } from '../src/engine/MathEngine.ts';
import type { GradeTier, MathTopic } from '../src/types/game.ts';

const TOPICS: MathTopic[] = ['ARITHMETIC', 'ALGEBRA', 'GEOMETRY', 'LOGIC', 'FRACTION'];
const GRADES: GradeTier[] = [1, 2, 3];
const DIFFICULTIES: Array<1 | 2 | 3> = [1, 2, 3];

test('MathEngine generates valid 4-option questions with unique options across all topics & grade tiers', () => {
  for (const topic of TOPICS) {
    for (const grade of GRADES) {
      for (const diff of DIFFICULTIES) {
        for (let iter = 0; iter < 8; iter++) {
          const q = generateMathQuestion(topic, grade, diff);
          assert.equal(q.topic, topic);
          assert.equal(q.gradeTier, grade);
          assert.ok(q.prompt.trim().length > 3, `Empty prompt for ${topic} G${grade}`);
          assert.equal(q.options.length, 4, `Expected 4 options for ${topic} G${grade}`);
          assert.ok(
            q.correctIndex >= 0 && q.correctIndex < 4,
            `Invalid correctIndex ${q.correctIndex} for ${topic}`,
          );

          // All 4 options must be distinct strings
          const unique = new Set(q.options.map((o) => o.trim()));
          assert.equal(
            unique.size,
            4,
            `Duplicate options found in ${topic} G${grade}: ${JSON.stringify(q.options)}`,
          );

          assert.ok(q.hint.trim().length > 0, `Missing hint for ${topic} G${grade}`);
        }
      }
    }
  }
});

test('MathEngine prioritizes matching Teacher CMS custom questions when available', () => {
  const custom = [
    {
      id: 'CMS_TEST_1',
      topic: 'ALGEBRA' as const,
      gradeTier: 2 as const,
      difficulty: 2 as const,
      prompt: 'Tìm x: 5x = 35',
      options: ['5', '6', '7', '8'],
      correctIndex: 2,
      hint: 'x = 35 / 5 = 7',
    },
  ];

  // Over 30 trials, custom question should be picked at least once (45% weight)
  let pickedCustom = 0;
  for (let i = 0; i < 30; i++) {
    const q = generateMathQuestion('ALGEBRA', 2, 2, custom);
    if (q.id === 'CMS_TEST_1') pickedCustom += 1;
  }
  assert.ok(pickedCustom > 0, 'Expected custom CMS question to be selected');
});
