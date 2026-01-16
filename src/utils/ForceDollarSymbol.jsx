import { useEffect } from "react";

const ForceDollarSymbol = () => {
  useEffect(() => {
    const fixTextNodes = () => {
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null,
        false
      );

      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && node.nodeValue.includes("₪")) {
          node.nodeValue = node.nodeValue.replace(/₪/g, "$");
        }
      }
    };

    // Run once immediately
    fixTextNodes();

    // Observe Google Translate DOM mutations
    const observer = new MutationObserver(() => {
      fixTextNodes();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => observer.disconnect();
  }, []);

  return null;
};

export default ForceDollarSymbol;
