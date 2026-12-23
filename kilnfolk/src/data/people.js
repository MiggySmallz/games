// How each person is painted: coat, trim, hair, skin, hat.
const p = (coat, trim, hair, skin, hat = '', hatCol = trim) => ({ coat, trim, hair, skin, hat, hatCol });
export const look = {
  you: p('#2b57a5', '#f3f1e6', '#4a2f22', '#d79d72', 'scarf', '#e0a02f'),
  maud: p('#c9563a', '#f3f1e6', '#d9d9d6', '#e8b994', 'bun', '#d9d9d6'),
  pim: p('#e0a02f', '#7a3d1c', '#1f1a1c', '#8a5637', 'cap', '#3c8a77'),
  fisher: p('#3f6f86', '#e4d9b8', '#8c8478', '#e3b08a', 'brim', '#d9c07a'),
  kid: p('#d8708a', '#f3f1e6', '#7a4526', '#edc19c', 'tails'),
  reeds: p('#5f8f3e', '#e4d9b8', '#a8602c', '#c98c63', 'brim', '#e3c77e'),
  walker: p('#7c6aa8', '#e4d9b8', '#3a2a22', '#a9714c', 'cap', '#c9563a'),
  stoker: p('#54504e', '#e0793a', '#2a2422', '#c08a63', 'cap', '#2e2b2a'),
  granny: p('#8f5b86', '#f3f1e6', '#ecebe6', '#e8bd9a', 'bun', '#ecebe6'),
  monk: p('#6d6f9c', '#d5d6ea', '#33283b', '#d8a37c', 'hood', '#4b4d7d'),
  odalys: p('#a8301a', '#f2b23e', '#2b1712', '#7d4a30', 'crown', '#f2b23e'),
  teodor: p('#1d4f8a', '#cfe6ee', '#e6e2d6', '#dba883', 'brim', '#163a66'),
  wren: p('#2c8577', '#f3f1e6', '#d8772f', '#efc5a3', 'scarf', '#f0dfa6'),
  isolde: p('#3b2d66', '#cfc3ea', '#111018', '#b98a78', 'hood', '#2a1f4c'),
  lorne: p('#8b8f97', '#2b4f9a', '#b9b6ae', '#d9ab8a', 'crown', '#2b4f9a'),
};
