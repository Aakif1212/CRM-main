export const generateBarHeights = (count) =>
    Array.from({ length: count }, () => {
      const h = Math.floor(Math.random() * 5) + 2;
      return `h-${h}`;
    });