export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;

  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .replace(/\\/g, '&#x5C;')
    .replace(/{/g, '&#x7B;')
    .replace(/}/g, '&#x7D;')
    .replace(/\[/g, '&#x5B;')
    .replace(/\]/g, '&#x5D;')
    .replace(/`/g, '&#x60;')
    .replace(/\$/g, '&#x24;')
    .replace(/\(/g, '&#x28;')
    .replace(/\)/g, '&#x29;')
    .replace(/\+/g, '&#x2B;')
    .replace(/,/g, '&#x2C;')
    .replace(/;/g, '&#x3B;')
    .replace(/=/g, '&#x3D;')
    .replace(/\?/g, '&#x3F;')
    .replace(/@/g, '&#x40;')
    .replace(/\^/g, '&#x5E;')
    .replace(/\|/g, '&#x7C;')
    .replace(/~/g, '&#x7E;');
};

export const stripHtml = (input) => {
  if (typeof input !== 'string') return input;
  return input.replace(/<[^>]*>/g, '');
};

export const validateInput = (input, maxLength = 1000) => {
  if (typeof input !== 'string') return false;
  if (input.length > maxLength) return false;

  const safePattern = /^[a-zA-Z0-9ğüşıöçĞÜŞİÖÇ\s.,!?@#$%^&*()_+\-=\[\]{};':"\\|<>\/\n\r\t]+$/;
  return safePattern.test(input);
};

export const sanitizeUrl = (url) => {
  if (typeof url !== 'string') return '';

  const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
  if (!urlPattern.test(url)) return '';

  return url;
};
