// Shared hotel image pool — used across all pages for consistent fallbacks
export const HOTEL_IMGS = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=600',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600',
  'https://images.unsplash.com/photo-1496417263034-38ec4f0b665a?w=600',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=600',
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600',
  'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?w=600',
  'https://images.unsplash.com/photo-1455587734955-081b22074882?w=600',
  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600',
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=600',
  'https://images.unsplash.com/photo-1600011689032-8b628b8a8747?w=600',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600',
];

export const hotelImg = (id) =>
  HOTEL_IMGS[id ? parseInt(id.slice(-2), 16) % HOTEL_IMGS.length : 0];

export const resolveImg = (img, id) => {
  if (!img) return hotelImg(id);
  if (img.startsWith('http') || img.startsWith('blob:')) return img;
  return img.startsWith('/') ? img : '/' + img;
};
