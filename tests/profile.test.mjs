import test from 'node:test';
import assert from 'node:assert/strict';
import { profile } from '../src/data/profile.mjs';

test('profile data keeps the existing identity and public destinations', () => {
  assert.equal(profile.name, 'Oussama Ech-charef');
  assert.equal(profile.role, 'Junior Web Developer & Mobile Development Student');
  assert.equal(profile.location, 'Tangier, Morocco');
  assert.deepEqual(profile.socialLinks.map(({ label, href }) => [label, href]), [
    ['WhatsApp', 'https://wa.me/212678831471'],
    ['X', 'https://x.com/oussamaEcharef'],
    ['Email', 'mailto:oussamacharef71@gmail.com']
  ]);
  assert.deepEqual(profile.actionLinks.map(({ label, href }) => [label, href]), [
    ['PORTFOLIO', '#'],
    ['GITHUB', 'https://github.com/Oussama-Ech-charef'],
    ['LINKEDIN', 'https://linkedin.com/in/oussamaech-charef'],
    ['MASTODON', 'https://mastodon.social/@OussamaEchcharef']
  ]);
  assert.deepEqual(profile.typingPhrases, ['Learning Laravel, Tailwind CSS, Alpine.js, Kotlin and Android']);
  assert.deepEqual(profile.learningTechnologies, ['Laravel', 'Tailwind CSS', 'Alpine.js', 'Kotlin', 'Android']);
});
