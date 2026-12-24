// How a hit goes away: the ring fades. With less motion it does the same, for nothing goes from place to place.
export const look = {
  hit(field) { field.querySelector('.ring').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease-in' }); },
};
