'use strict';

const { SKILL_CONFIGS, YARN_CONFIGS } = require('../backend/patternGenerator');

module.exports = function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();

  res.json({
    skillLevels: Object.entries(SKILL_CONFIGS).map(([key, v]) => ({
      key,
      label: v.label,
      icon: v.icon,
    })),
    yarnTypes: Object.entries(YARN_CONFIGS).map(([key, v]) => ({
      key,
      label: v.label,
    })),
  });
};
