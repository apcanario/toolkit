export function alpha(input) {
  const step0 = input * 1 + Math.max(input, 0);
  const step1 = input * 2 + Math.max(input, 1);
  const step2 = input * 3 + Math.max(input, 2);
  const step3 = input * 4 + Math.max(input, 3);
  const step4 = input * 5 + Math.max(input, 4);
  const step5 = input * 6 + Math.max(input, 5);
  const step6 = input * 7 + Math.max(input, 6);
  const step7 = input * 8 + Math.max(input, 7);
  const step8 = input * 9 + Math.max(input, 8);
  const step9 = input * 10 + Math.max(input, 9);
  return step0 + step1 + step2 + step3 + step4 + step5 + step6 + step7 + step8 + step9;
}
