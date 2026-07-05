function icon(name) {
  const icons = {
    flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4.8c0-.44.36-.8.8-.8h11.7c.67 0 1.05.76.65 1.3L16.7 7.2c-.22.3-.22.7 0 1l1.45 1.9c.4.54.02 1.3-.65 1.3H7.2V21H5Z"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.02-8 4.5V20h16v-1.5c0-2.48-3.58-4.5-8-4.5Z"/></svg>',
    kart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 16.5A2.5 2.5 0 1 0 7 21a2.5 2.5 0 0 0 0-4.5Zm10 0a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM8.5 8l1.2-2.4A1 1 0 0 1 10.6 5h2.8a1 1 0 0 1 .9.6L15.5 8H19a2 2 0 0 1 2 2v4.4a1 1 0 0 1-1 1h-1.2a3.7 3.7 0 0 0-7.2 0H12a3.7 3.7 0 0 0-7.2 0H4a1 1 0 0 1-1-1V11a3 3 0 0 1 3-3h2.5Zm2.4 0h2.2l-.5-1h-1.2l-.5 1Z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Zm1-10.4V7h-2v5.4l4.4 2.6 1-1.7-3.4-1.7Z"/></svg>',
    ruble: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7.2a4.8 4.8 0 0 1 0 9.6H10v2h6v2h-6V21H7v-4.4H5v-2h2v-2H5v-2h2V3Zm3 7.6h4.2a2.8 2.8 0 1 0 0-5.6H10v5.6Z"/></svg>',
    helmet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-9 9v4a3 3 0 0 0 3 3h4v-5H5v-2a7 7 0 0 1 14 0v2h-7v5h6a3 3 0 0 0 3-3v-4a9 9 0 0 0-9-9Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.2 16.2-3.4-3.4-1.8 1.8 5.2 5.2L20.5 8.5l-1.8-1.8-9.5 9.5Z"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m18.3 5.7-1.4-1.4L12 9.2 7.1 4.3 5.7 5.7l4.9 4.9-4.9 4.9 1.4 1.4 4.9-4.9 4.9 4.9 1.4-1.4-4.9-4.9 4.9-4.9Z"/></svg>',
    filter: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16l-6 7v5l-4 2v-7L4 5Z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h2v3h6V2h2v3h3v16H4V5h3V2Zm11 8H6v9h12v-9Z"/></svg>',
  };
  return `<span class="icon icon-${name}">${icons[name] || icons.flag}</span>`;
}
