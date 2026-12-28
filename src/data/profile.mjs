import profileData from './profile.json' with { type: 'json' };

export const profile = {
  name: profileData.name,
  role: profileData.role,
  location: profileData.location,
  avatarPath: profileData.avatarPath,
  typingPhrases: profileData.typingPhrases,
  education: profileData.education,
  technologies: profileData.technologies,
  learningTechnologies: profileData.learningTechnologies,
  services: profileData.services,
  socialLinks: profileData.socialLinks,
  actionLinks: profileData.actionLinks
};
