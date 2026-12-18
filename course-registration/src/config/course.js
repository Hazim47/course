// Course settings. Edit here, never hardcode a price inside components.
// The price is NOT known yet, so it is empty by default. Set VITE_COURSE_PRICE
// in .env.local or in Vercel (for example "120 د.أ") to display it.
export const COURSE = {
  price: import.meta.env.VITE_COURSE_PRICE || '',
};

export const COURSE_PRICE_TEXT = COURSE.price
  ? `سعر الدورة: ${COURSE.price}`
  : 'سعر الدورة يُعلن قريباً';
