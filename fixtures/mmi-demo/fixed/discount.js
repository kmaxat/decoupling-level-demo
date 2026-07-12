export const discountFor = (cents, isBigSpender) => cents <= 0 ? 0 : Math.round(cents * (isBigSpender ? 0.2 : 0.1));
