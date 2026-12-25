import test from 'node:test';
import assert from 'node:assert/strict';
import { profile } from '../src/data/profile.mjs';

test('profile data keeps the existing identity and public destinations', () => {
  assert.equal(profile.name, 'Oussama Ech-charef');
  assert.equal(profile.role, 'Full-Stack Web Developer');
  assert.equal(profile.location, 'Tangier, Morocco');
  assert.deepEqual(profile.socialLinks.map(({ label, href }) => [label, href]), [
    ['WhatsApp', 'https://wa.me/212678831471'],
    ['X', 'https://x.com/oussamaEcharef'],
    ['Email', 'mailto:oussamacharef71@gmail.com']
  ]);
  assert.deepEqual(profile.actionLinks.map(({ label, href }) => [label, href]), [
    ['PORTFOLIO', 'https://portfolio-v1-five-pi.vercel.app/'],
    ['GITHUB', 'https://github.com/Oussama-Ech-charef'],
    ['LINKEDIN', 'https://linkedin.com/in/oussamaech-charef'],
    ['MASTODON', 'https://mastodon.social/@OussamaEchcharef']
  ]);
  assert.deepEqual(profile.typingPhrases, ['I build web and mobile apps with Laravel, React and Kotlin']);
});
