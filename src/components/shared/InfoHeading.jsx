import React from "react";

const InfoHeading = ({ children }) => {
  const items = React.Children.toArray(children);

  return (
    <div className="flex items-start gap-1">
      <span className="bg-primary w-20 h-1.5 mt-3"></span>

      <div className="flex flex-col">
        {items.map((child, index) => (
          <div key={index} className="leading-tight">
            {child}
          </div>
        ))}
      </div>
    </div>
  );
};

export default InfoHeading;
