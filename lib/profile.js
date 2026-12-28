const data = require('../src/data/profile.json');

const allLinks = [...data.socialLinks, ...data.actionLinks];
const workContactSet = new Set(data.workContacts || []);

const formatLink = (item) => `${item.label}: ${item.href}`;

module.exports = {
  owner: data.name,
  role: data.role,
  education: data.education,
  technologies: data.technologies.join(', '),
  learningTechnologies: data.learningTechnologies.join(', '),
  services: data.services.join(', '),
  workContacts: allLinks.filter((item) => workContactSet.has(item.id)).map(formatLink),
  contact: data.socialLinks
    .filter((item) => item.id === 'whatsapp' || item.id === 'email')
    .map(formatLink),
  publicLinks: allLinks
    .filter((item) => item.id !== 'whatsapp' && item.id !== 'email')
    .map((item) => `${item.label.charAt(0).toUpperCase() + item.label.slice(1).toLowerCase()}: ${item.href}`)
};
