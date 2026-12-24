// A finger is drawn by the CSS. A note of the app has no finger, so its ring comes and goes here. With less motion it is the same: nothing goes from place to place.
export const look = {
  hit(field) { if (!field.hasAttribute('data-down')) field.querySelector('.ring').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease-in' }); },
};
