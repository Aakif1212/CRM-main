import React from 'react';
import { Anchor } from '@mantine/core';

const CustomAnchor = ({ text, onClick, style = {} }) => (
    <Anchor
        component="button"
        type="button"
        size="sm"
        style={{ color: "#10D1FC", fontWeight: 500, ...style }}
        onClick={onClick}
    >
        {text}
    </Anchor>
);

export default CustomAnchor;
